// Compartilhar conquistas com amigas (ex.: a irmã), com privacidade.
// - Cada conta tem um código (ex.: "K7P2M9QX"). Para virar amiga: uma convida pelo código e a outra aceita.
// - Compartilhar começa desligado. Ligado, as amigas veem só um resumo: conquistas e números.
//   Títulos, anotações, descobertas e fotos nunca saem da sua conta.
// As regras de quem vê o quê ficam no banco (tabelas nerdout_compartilhado e nerdout_amizades).
import { useEffect, useRef } from 'react';

import { useDados } from './dados';
import { calcularSequencia } from './datas';
import { hobby } from './hobbies';
import { calcularConquistas, contarPorHobby, listarFeitos } from './jornada';
import { supabase } from './supabase';

export type MeuPerfil = { nome: string; codigo: string; compartilhar: boolean };

export type Resumo = {
  total?: number;
  sequencia?: number;
  porHobby?: { emoji: string; texto: string }[];
  conquistas?: { emoji: string; titulo: string }[];
};

export type Amizade = {
  id: string;
  de: string;
  para: string;
  nome_de: string;
  nome_para: string;
  aceita: boolean;
};

export type Amiga = { user_id: string; nome: string; resumo: Resumo; atualizado_em: string };

// Sem letras e números fáceis de confundir (O e 0, I e 1).
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function novoCodigo() {
  return Array.from({ length: 8 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
}

function traduzir(msg: string) {
  if (/codigo nao encontrado/i.test(msg)) return 'Não achei esse código. Confira as letras e os números.';
  if (/esse codigo e seu/i.test(msg)) return 'Esse é o seu próprio código. Peça o código da outra pessoa.';
  if (/fetch|network|load failed/i.test(msg)) return 'Sem internet. Tente de novo quando a conexão voltar.';
  return msg;
}

// Busca (ou cria, na primeira vez) o seu perfil de compartilhar.
export async function carregarMeuPerfil(usuarioId: string): Promise<MeuPerfil> {
  const { data, error } = await supabase
    .from('nerdout_compartilhado')
    .select('nome, codigo, compartilhar')
    .eq('user_id', usuarioId)
    .maybeSingle();
  if (error) throw new Error(traduzir(error.message));
  if (data) return data as MeuPerfil;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const novo = { nome: '', codigo: novoCodigo(), compartilhar: false };
    const r = await supabase.from('nerdout_compartilhado').insert(novo);
    if (!r.error) return novo;
    if (r.error.code !== '23505') throw new Error(traduzir(r.error.message));
  }
  throw new Error('Não consegui criar seu código. Tente de novo.');
}

export async function salvarMeuPerfil(usuarioId: string, mudancas: Partial<MeuPerfil> & { resumo?: Resumo }) {
  const { error } = await supabase
    .from('nerdout_compartilhado')
    .update({ ...mudancas, atualizado_em: new Date().toISOString() })
    .eq('user_id', usuarioId);
  if (error) throw new Error(traduzir(error.message));
}

// Convida pelo código. Devolve o nome da pessoa convidada.
export async function convidar(codigo: string): Promise<string> {
  const { data, error } = await supabase.rpc('nerdout_convidar', { p_codigo: codigo });
  if (error) throw new Error(traduzir(error.message));
  return data as string;
}

export async function listarAmizades(): Promise<Amizade[]> {
  const { data, error } = await supabase.from('nerdout_amizades').select('*').order('criado_em');
  if (error) throw new Error(traduzir(error.message));
  return (data ?? []) as Amizade[];
}

export async function aceitarConvite(id: string) {
  const { error } = await supabase.rpc('nerdout_aceitar', { p_id: id });
  if (error) throw new Error(traduzir(error.message));
}

// Recusar um convite, cancelar um convite enviado ou desfazer uma amizade.
export async function desfazer(id: string) {
  const { error } = await supabase.from('nerdout_amizades').delete().eq('id', id);
  if (error) throw new Error(traduzir(error.message));
}

// Resumos das amigas que escolheram compartilhar (o banco só devolve esses).
export async function listarAmigas(ids: string[]): Promise<Amiga[]> {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('nerdout_compartilhado')
    .select('user_id, nome, resumo, atualizado_em')
    .in('user_id', ids);
  if (error) throw new Error(traduzir(error.message));
  return (data ?? []) as Amiga[];
}

// O que as amigas veem: só números e conquistas, nunca títulos.
export function montarResumo(dados: Parameters<typeof calcularConquistas>[0]): Resumo {
  const feitos = listarFeitos(dados.livros, dados.temas).filter((f) => !f.parei);
  return {
    total: feitos.length,
    sequencia: calcularSequencia(new Set(dados.diasComLeitura)),
    porHobby: contarPorHobby(feitos).map((p) => {
      const h = hobby(p.hobbyId);
      return { emoji: h.emoji, texto: `${p.total} ${p.total === 1 ? h.unidade[0] : h.unidade[1]}` };
    }),
    conquistas: calcularConquistas(dados)
      .filter((c) => c.atual >= c.meta)
      .map((c) => ({ emoji: c.emoji, titulo: c.titulo })),
  };
}

// Mantém o seu resumo atualizado na nuvem, se você escolheu compartilhar.
// Fica ligado enquanto o app está aberto; só envia quando algo muda.
let compartilhandoAgora: boolean | null = null; // guardado pela tela de compartilhar
export function avisarQueCompartilha(sim: boolean) {
  compartilhandoAgora = sim;
}

export function useManterResumoAtualizado() {
  const dados = useDados();
  const usuarioId = dados.sessao?.user.id;
  const enviado = useRef<string | null>(null);
  const usuarioDoResumo = useRef<string | undefined>(undefined);
  const { livros, temas, registros, anotacoes, diasComLeitura, carregado } = dados;

  useEffect(() => {
    if (!usuarioId || !carregado) return;
    if (usuarioDoResumo.current !== usuarioId) {
      // Trocou de conta: esquece o que sabia da conta anterior.
      usuarioDoResumo.current = usuarioId;
      compartilhandoAgora = null;
      enviado.current = null;
    }
    let cancelado = false;
    const espera = setTimeout(async () => {
      try {
        if (compartilhandoAgora === null) {
          const { data } = await supabase
            .from('nerdout_compartilhado')
            .select('compartilhar')
            .eq('user_id', usuarioId)
            .maybeSingle();
          compartilhandoAgora = !!data?.compartilhar;
        }
        if (!compartilhandoAgora || cancelado) return;
        const resumo = montarResumo({ livros, temas, registros, anotacoes, diasComLeitura });
        const texto = JSON.stringify(resumo);
        if (texto === enviado.current) return;
        await salvarMeuPerfil(usuarioId, { resumo });
        enviado.current = texto;
      } catch {
        // Sem internet: tenta de novo na próxima mudança.
      }
    }, 3000);
    return () => {
      cancelado = true;
      clearTimeout(espera);
    };
  }, [usuarioId, carregado, livros, temas, registros, anotacoes, diasComLeitura]);
}
