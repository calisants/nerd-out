// Toda a leitura e escrita de dados do app passa por este arquivo.
// Os dados ficam na nuvem (Supabase), ligados à conta de quem entrou.
// Assim, o que você anota no celular aparece no computador, e vice-versa.
//
// Como funciona: a tela muda na hora (sem esperar a internet) e, ao mesmo tempo,
// a mudança é enviada para a nuvem. Se o envio falhar, aparece um aviso.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { chaveDoDia } from './datas';
import { supabase } from './supabase';
import type { Situacao, Sugestao } from './hobbies';
import { statusDaSituacao } from './avaliacao';
import type { Anotacao, Livro, Registro, StatusLivro, StatusTema, Tema } from './types';

// Onde a primeira versão do app guardava tudo no aparelho (antes do login existir).
const CHAVE_LOCAL_ANTIGA = 'nerd-out:v1';

type Estado = {
  livros: Livro[];
  anotacoes: Anotacao[];
  diasComLeitura: string[]; // dias com alguma atividade, ex.: ["2026-12-04", "2026-12-05"]
  hobbies: string[]; // hobbies que a pessoa escolheu seguir, ex.: ["leitura", "mitologia"]
  temas: Tema[];
  registros: Registro[];
};

type Valor = Estado & {
  sessao: Session | null;
  verificandoLogin: boolean;
  carregado: boolean;
  erroNuvem: string | null;
  limparErro: () => void;
  entrar: (email: string, senha: string) => Promise<string | null>;
  criarConta: (email: string, senha: string) => Promise<{ erro: string | null; precisaConfirmar: boolean }>;
  sair: () => Promise<void>;
  adicionarLivro: (dados: Omit<Livro, 'id' | 'criadoEm' | 'paginaAtual'> & { paginaAtual?: number }) => Livro;
  mudarStatus: (id: string, status: StatusLivro) => void;
  atualizarPagina: (id: string, pagina: number) => void;
  removerLivro: (id: string) => void;
  adicionarAnotacao: (dados: Omit<Anotacao, 'id' | 'criadoEm'>) => void;
  removerAnotacao: (id: string) => void;
  marcarDiaDeLeitura: () => void;
  definirHobbies: (hobbies: string[]) => void;
  salvarSugestao: (hobbyId: string, sugestao: Sugestao) => Tema;
  adicionarTema: (dados: Pick<Tema, 'categoria' | 'tipo' | 'titulo' | 'descricao'>) => Tema;
  // Algo que você já fez: entra direto em "Feitos", com a data e os campos extras.
  registrarFeito: (
    dados: Pick<Tema, 'categoria' | 'tipo' | 'titulo' | 'descricao' | 'detalhes' | 'concluidoEm'> & {
      situacao: Situacao;
    },
  ) => Tema;
  // Muda a situação (ex.: Lendo -> Li -> Abandonei), a nota ou o "faria de novo?" de um tema.
  mudarSituacaoTema: (id: string, situacao: 'quero' | Situacao) => void;
  mudarDetalhesTema: (id: string, mudancas: Record<string, string | undefined>) => void;
  mudarStatusTema: (id: string, status: StatusTema) => void;
  atualizarProgressoTema: (id: string, progresso: number) => void;
  removerTema: (id: string) => void;
  adicionarRegistro: (dados: Omit<Registro, 'id' | 'criadoEm'>) => void;
  removerRegistro: (id: string) => void;
};

const vazio: Estado = { livros: [], anotacoes: [], diasComLeitura: [], hobbies: [], temas: [], registros: [] };
const Contexto = createContext<Valor | null>(null);

function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---- Conversão entre o formato do app (camelCase) e o das tabelas (snake_case) ----
function livroParaLinha(l: Livro) {
  return {
    id: l.id,
    titulo: l.titulo,
    autor: l.autor,
    capa_url: l.capaUrl ?? null,
    total_paginas: l.totalPaginas ?? null,
    pagina_atual: l.paginaAtual,
    genero: l.genero ?? null,
    status: l.status,
    criado_em: l.criadoEm,
    terminado_em: l.terminadoEm ?? null,
    atualizado_em: new Date().toISOString(),
  };
}
function linhaParaLivro(r: any): Livro {
  return {
    id: r.id,
    titulo: r.titulo,
    autor: r.autor,
    capaUrl: r.capa_url ?? undefined,
    totalPaginas: r.total_paginas ?? undefined,
    paginaAtual: r.pagina_atual,
    genero: r.genero ?? undefined,
    status: r.status,
    criadoEm: r.criado_em,
    terminadoEm: r.terminado_em ?? undefined,
  };
}
function anotacaoParaLinha(a: Anotacao) {
  return {
    id: a.id,
    livro_id: a.livroId,
    tipo: a.tipo,
    texto: a.texto,
    pagina: a.pagina ?? null,
    criado_em: a.criadoEm,
  };
}
function linhaParaAnotacao(r: any): Anotacao {
  return {
    id: r.id,
    livroId: r.livro_id,
    tipo: r.tipo,
    texto: r.texto,
    pagina: r.pagina ?? undefined,
    criadoEm: r.criado_em,
  };
}

function temaParaLinha(t: Tema) {
  return {
    id: t.id,
    categoria: t.categoria,
    tipo: t.tipo,
    titulo: t.titulo,
    descricao: t.descricao ?? null,
    status: t.status,
    progresso: t.progresso,
    sugestao_id: t.sugestaoId ?? null,
    criado_em: t.criadoEm,
    concluido_em: t.concluidoEm ?? null,
    detalhes: t.detalhes ?? {},
  };
}
function linhaParaTema(r: any): Tema {
  return {
    id: r.id,
    categoria: r.categoria,
    tipo: r.tipo,
    titulo: r.titulo,
    descricao: r.descricao ?? undefined,
    status: r.status,
    progresso: r.progresso,
    sugestaoId: r.sugestao_id ?? undefined,
    criadoEm: r.criado_em,
    concluidoEm: r.concluido_em ?? undefined,
    detalhes: r.detalhes ?? undefined,
  };
}
function registroParaLinha(r: Registro) {
  return {
    id: r.id,
    tema_id: r.temaId ?? null,
    categoria: r.categoria,
    tipo: r.tipo,
    texto: r.texto,
    criado_em: r.criadoEm,
  };
}
function linhaParaRegistro(r: any): Registro {
  return {
    id: r.id,
    temaId: r.tema_id ?? undefined,
    categoria: r.categoria,
    tipo: r.tipo,
    texto: r.texto,
    criadoEm: r.criado_em,
  };
}

// Traduz as mensagens de erro mais comuns do login para português.
function traduzirErro(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-mail ou senha errados.';
  if (m.includes('email not confirmed'))
    return 'Falta confirmar o e-mail. Abra o link que chegou na sua caixa de entrada.';
  if (m.includes('already registered')) return 'Esse e-mail já tem conta. Use "Entrar".';
  if (m.includes('password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (m.includes('invalid') && m.includes('email')) return 'Esse e-mail não parece válido.';
  if (m.includes('rate limit')) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if (m.includes('fetch') || m.includes('network')) return 'Sem conexão com a internet.';
  return msg;
}

export function ProvedorDeDados({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(vazio);
  const [sessao, setSessao] = useState<Session | null>(null);
  const [verificandoLogin, setVerificandoLogin] = useState(true);
  // Para qual conta os dados em "estado" foram carregados (evita mostrar dados de outra conta).
  const [dadosDaConta, setDadosDaConta] = useState<string | null>(null);
  const [erroNuvem, setErroNuvem] = useState<string | null>(null);

  // Cópia sempre atualizada do estado, para as ações lerem o valor mais recente.
  const estadoRef = useRef(estado);
  useEffect(() => {
    estadoRef.current = estado;
  }, [estado]);

  // 1) Descobre se já tem alguém logado e acompanha entradas/saídas.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session);
      setVerificandoLogin(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      setSessao(novaSessao);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const usuarioId = sessao?.user.id;

  // 2) Quando alguém entra, busca os dados dessa pessoa na nuvem.
  useEffect(() => {
    if (!usuarioId) return;
    let cancelado = false;
    (async () => {
      await migrarDadosLocais();
      const [livros, anotacoes, dias, perfil, temas, registros] = await Promise.all([
        supabase.from('nerdout_livros').select('*').order('criado_em', { ascending: false }),
        supabase.from('nerdout_anotacoes').select('*').order('criado_em', { ascending: false }),
        supabase.from('nerdout_dias_leitura').select('dia'),
        supabase.from('nerdout_perfil').select('hobbies').maybeSingle(),
        supabase.from('nerdout_temas').select('*').order('criado_em', { ascending: false }),
        supabase.from('nerdout_registros').select('*').order('criado_em', { ascending: false }),
      ]);
      if (cancelado) return;
      const erro = livros.error ?? anotacoes.error ?? dias.error ?? perfil.error ?? temas.error ?? registros.error;
      if (erro) setErroNuvem('Não consegui carregar seus dados: ' + traduzirErro(erro.message));
      setEstado({
        livros: (livros.data ?? []).map(linhaParaLivro),
        anotacoes: (anotacoes.data ?? []).map(linhaParaAnotacao),
        diasComLeitura: (dias.data ?? []).map((d: any) => d.dia),
        // Quem ainda não escolheu hobbies começa só com Livros.
        hobbies: perfil.data?.hobbies?.length ? perfil.data.hobbies : ['leitura'],
        temas: (temas.data ?? []).map(linhaParaTema),
        registros: (registros.data ?? []).map(linhaParaRegistro),
      });
      setDadosDaConta(usuarioId);
    })();
    return () => {
      cancelado = true;
    };
  }, [usuarioId]);

  // Envia uma mudança para a nuvem e avisa se der errado.
  const enviar = useCallback(async (operacao: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await operacao;
    if (error) setErroNuvem('Não consegui salvar na nuvem: ' + traduzirErro(error.message));
  }, []);

  const carregado = !!usuarioId && dadosDaConta === usuarioId;
  const visivel = carregado ? estado : vazio;

  const valor = useMemo<Valor>(() => {
    function registrarDiaDeHoje() {
      const hoje = chaveDoDia(new Date());
      if (estadoRef.current.diasComLeitura.includes(hoje)) return;
      setEstado((e) => ({ ...e, diasComLeitura: [...e.diasComLeitura, hoje] }));
      enviar(supabase.from('nerdout_dias_leitura').upsert({ dia: hoje }, { ignoreDuplicates: true }));
    }

    function salvarLivro(livro: Livro) {
      setEstado((e) => ({ ...e, livros: e.livros.map((l) => (l.id === livro.id ? livro : l)) }));
      enviar(supabase.from('nerdout_livros').update(livroParaLinha(livro)).eq('id', livro.id));
    }

    function salvarTema(tema: Tema) {
      setEstado((e) => ({ ...e, temas: e.temas.map((t) => (t.id === tema.id ? tema : t)) }));
      enviar(supabase.from('nerdout_temas').update(temaParaLinha(tema)).eq('id', tema.id));
    }

    function criarTema(tema: Tema) {
      setEstado((e) => ({ ...e, temas: [tema, ...e.temas] }));
      enviar(supabase.from('nerdout_temas').insert(temaParaLinha(tema)));
      return tema;
    }

    return {
      ...visivel,
      sessao,
      verificandoLogin,
      carregado,
      erroNuvem,
      limparErro: () => setErroNuvem(null),

      async entrar(email, senha) {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
        return error ? traduzirErro(error.message) : null;
      },
      async criarConta(email, senha) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: senha,
          // Depois de confirmar o e-mail, a pessoa volta para o site do app.
          options: { emailRedirectTo: process.env.EXPO_PUBLIC_SITE_URL },
        });
        if (error) return { erro: traduzirErro(error.message), precisaConfirmar: false };
        // Se o Supabase pede confirmação de e-mail, a conta é criada mas ainda sem sessão.
        return { erro: null, precisaConfirmar: !data.session };
      },
      async sair() {
        await supabase.auth.signOut();
      },

      adicionarLivro(dados) {
        const livro: Livro = {
          ...dados,
          id: novoId(),
          paginaAtual: dados.paginaAtual ?? 0,
          criadoEm: new Date().toISOString(),
          terminadoEm: dados.status === 'lido' ? new Date().toISOString() : undefined,
        };
        setEstado((e) => ({ ...e, livros: [livro, ...e.livros] }));
        enviar(supabase.from('nerdout_livros').insert(livroParaLinha(livro)));
        return livro;
      },
      mudarStatus(id, status) {
        const l = estadoRef.current.livros.find((x) => x.id === id);
        if (!l) return;
        const terminou = status === 'lido';
        salvarLivro({
          ...l,
          status,
          terminadoEm: terminou ? new Date().toISOString() : undefined,
          paginaAtual: terminou && l.totalPaginas ? l.totalPaginas : l.paginaAtual,
        });
      },
      atualizarPagina(id, pagina) {
        const l = estadoRef.current.livros.find((x) => x.id === id);
        if (!l) return;
        const limite = l.totalPaginas ?? Number.MAX_SAFE_INTEGER;
        const nova = Math.max(0, Math.min(pagina, limite));
        salvarLivro({ ...l, paginaAtual: nova, status: l.status === 'quero-ler' && nova > 0 ? 'lendo' : l.status });
        registrarDiaDeHoje();
      },
      removerLivro(id) {
        setEstado((e) => ({
          ...e,
          livros: e.livros.filter((l) => l.id !== id),
          anotacoes: e.anotacoes.filter((a) => a.livroId !== id),
        }));
        // As anotações do livro são apagadas junto na nuvem (on delete cascade).
        enviar(supabase.from('nerdout_livros').delete().eq('id', id));
      },
      adicionarAnotacao(dados) {
        const anotacao: Anotacao = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
        setEstado((e) => ({ ...e, anotacoes: [anotacao, ...e.anotacoes] }));
        enviar(supabase.from('nerdout_anotacoes').insert(anotacaoParaLinha(anotacao)));
        registrarDiaDeHoje();
      },
      removerAnotacao(id) {
        setEstado((e) => ({ ...e, anotacoes: e.anotacoes.filter((a) => a.id !== id) }));
        enviar(supabase.from('nerdout_anotacoes').delete().eq('id', id));
      },
      marcarDiaDeLeitura: registrarDiaDeHoje,

      definirHobbies(hobbies) {
        setEstado((e) => ({ ...e, hobbies }));
        enviar(supabase.from('nerdout_perfil').upsert({ hobbies, atualizado_em: new Date().toISOString() }));
      },
      salvarSugestao(hobbyId, sugestao) {
        const existente = estadoRef.current.temas.find((t) => t.sugestaoId === sugestao.id);
        if (existente) return existente;
        return criarTema({
          id: novoId(),
          categoria: hobbyId,
          tipo: sugestao.tipo,
          titulo: sugestao.titulo,
          descricao: sugestao.descricao,
          status: 'quero',
          progresso: 0,
          sugestaoId: sugestao.id,
          criadoEm: new Date().toISOString(),
        });
      },
      adicionarTema(dados) {
        return criarTema({ ...dados, id: novoId(), status: 'quero', progresso: 0, criadoEm: new Date().toISOString() });
      },
      registrarFeito({ situacao, ...dados }) {
        const status = statusDaSituacao(situacao);
        registrarDiaDeHoje();
        return criarTema({
          ...dados,
          detalhes: { ...dados.detalhes, ...(situacao === 'parei' ? { situacao: 'parei' } : {}) },
          id: novoId(),
          status,
          progresso: status === 'explorado' ? 100 : 10,
          concluidoEm: status === 'explorado' ? dados.concluidoEm : undefined,
          criadoEm: status === 'explorado' ? new Date().toISOString() : (dados.concluidoEm ?? new Date().toISOString()),
        });
      },
      mudarSituacaoTema(id, situacao) {
        const t = estadoRef.current.temas.find((x) => x.id === id);
        if (!t) return;
        const status = statusDaSituacao(situacao);
        const { situacao: _antiga, ...resto } = t.detalhes ?? {};
        salvarTema({
          ...t,
          status,
          detalhes: situacao === 'parei' ? { ...resto, situacao: 'parei' } : resto,
          progresso: status === 'explorado' ? 100 : status === 'quero' ? 0 : Math.max(t.progresso, 10),
          concluidoEm: status === 'explorado' ? (t.concluidoEm ?? new Date().toISOString()) : undefined,
        });
        if (status !== 'quero') registrarDiaDeHoje();
      },
      mudarDetalhesTema(id, mudancas) {
        const t = estadoRef.current.temas.find((x) => x.id === id);
        if (!t) return;
        const detalhes: Record<string, string> = { ...t.detalhes };
        for (const [chave, valor] of Object.entries(mudancas)) {
          if (valor) detalhes[chave] = valor;
          else delete detalhes[chave];
        }
        salvarTema({ ...t, detalhes });
      },
      mudarStatusTema(id, status) {
        const t = estadoRef.current.temas.find((x) => x.id === id);
        if (!t) return;
        const terminou = status === 'explorado';
        salvarTema({
          ...t,
          status,
          progresso: terminou ? 100 : status === 'quero' ? 0 : Math.max(t.progresso, 10),
          concluidoEm: terminou ? new Date().toISOString() : undefined,
        });
        if (status !== 'quero') registrarDiaDeHoje();
      },
      atualizarProgressoTema(id, progresso) {
        const t = estadoRef.current.temas.find((x) => x.id === id);
        if (!t) return;
        const p = Math.max(0, Math.min(100, Math.round(progresso)));
        const status: StatusTema = p >= 100 ? 'explorado' : p > 0 ? 'explorando' : t.status;
        salvarTema({
          ...t,
          progresso: p,
          status,
          concluidoEm: status === 'explorado' ? (t.concluidoEm ?? new Date().toISOString()) : undefined,
        });
        registrarDiaDeHoje();
      },
      removerTema(id) {
        setEstado((e) => ({
          ...e,
          temas: e.temas.filter((t) => t.id !== id),
          registros: e.registros.filter((r) => r.temaId !== id),
        }));
        enviar(supabase.from('nerdout_temas').delete().eq('id', id));
      },
      adicionarRegistro(dados) {
        const registro: Registro = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
        setEstado((e) => ({ ...e, registros: [registro, ...e.registros] }));
        enviar(supabase.from('nerdout_registros').insert(registroParaLinha(registro)));
        registrarDiaDeHoje();
      },
      removerRegistro(id) {
        setEstado((e) => ({ ...e, registros: e.registros.filter((r) => r.id !== id) }));
        enviar(supabase.from('nerdout_registros').delete().eq('id', id));
      },
    };
  }, [visivel, sessao, verificandoLogin, carregado, erroNuvem, enviar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

// Se este aparelho tem dados da primeira versão (antes do login), envia tudo
// para a conta que acabou de entrar e depois apaga a cópia local.
async function migrarDadosLocais() {
  const texto = await AsyncStorage.getItem(CHAVE_LOCAL_ANTIGA);
  if (!texto) return;
  try {
    const antigo: Estado = { ...vazio, ...JSON.parse(texto) };
    if (antigo.livros.length) {
      const r = await supabase.from('nerdout_livros').upsert(antigo.livros.map(livroParaLinha));
      if (r.error) return; // tenta de novo na próxima vez
    }
    const idsLivros = new Set(antigo.livros.map((l) => l.id));
    const notas = antigo.anotacoes.filter((a) => idsLivros.has(a.livroId));
    if (notas.length) {
      const r = await supabase.from('nerdout_anotacoes').upsert(notas.map(anotacaoParaLinha));
      if (r.error) return;
    }
    if (antigo.diasComLeitura.length) {
      const r = await supabase.from('nerdout_dias_leitura').upsert(
        antigo.diasComLeitura.map((dia) => ({ dia })),
        { ignoreDuplicates: true },
      );
      if (r.error) return;
    }
    await AsyncStorage.removeItem(CHAVE_LOCAL_ANTIGA);
  } catch {
    // Dados locais estragados: ignora para não travar o app.
  }
}

export function useDados() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useDados precisa estar dentro de <ProvedorDeDados>');
  return valor;
}
