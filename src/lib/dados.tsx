// Toda a leitura e escrita de dados do app passa por este arquivo.
// Os dados ficam na nuvem (Supabase), ligados à conta de quem entrou.
// Assim, o que você anota no celular aparece no computador, e vice-versa.
//
// Como funciona: a tela muda na hora (sem esperar a internet) e, ao mesmo tempo,
// a mudança entra numa "fila de envio" guardada no aparelho e é enviada para a nuvem.
// Sem internet, a fila espera e tenta de novo sozinha quando a conexão volta.
// Uma cópia dos dados também fica no aparelho, para o app abrir mesmo sem internet.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { chaveDoDia } from './datas';
import { apagarFoto } from './fotos';
import { supabase, veioDoLinkDeSenha } from './supabase';
import type { Situacao, Sugestao } from './hobbies';
import { statusDaSituacao } from './avaliacao';
import type { Anotacao, Livro, Registro, StatusLivro, StatusTema, Tema } from './types';

// Onde a primeira versão do app guardava tudo no aparelho (antes do login existir).
const CHAVE_LOCAL_ANTIGA = 'nerd-out:v1';
// Cópia dos dados e fila de envio, guardadas no aparelho, separadas por conta.
const chaveCopia = (usuario: string) => `nerd-out:copia:${usuario}`;
const chaveFila = (usuario: string) => `nerd-out:fila:${usuario}`;

const AVISO_SEM_INTERNET =
  'Sem internet. O que você registrar fica guardado neste aparelho e vai para a nuvem quando a conexão voltar.';

// Uma mudança esperando para ir para a nuvem. Ex.: { tabela: 'nerdout_temas', acao: 'delete', id: 'abc' }
type Envio = {
  tabela: string;
  acao: 'insert' | 'update' | 'upsert' | 'delete';
  dados?: Record<string, unknown>;
  id?: string;
  ignorarRepetidos?: boolean;
};

function executar(e: Envio): PromiseLike<{ error: { message: string; code?: string } | null }> {
  const tabela = supabase.from(e.tabela);
  if (e.acao === 'insert') return tabela.insert(e.dados!);
  if (e.acao === 'upsert') return tabela.upsert(e.dados!, { ignoreDuplicates: !!e.ignorarRepetidos });
  if (e.acao === 'update') return tabela.update(e.dados!).eq('id', e.id!);
  return tabela.delete().eq('id', e.id!);
}

// Erro de conexão (sem internet), e não um erro do banco de dados.
function ehErroDeRede(msg: string) {
  return /fetch|network|load failed|timed? ?out|offline/i.test(msg);
}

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
  // "Esqueci minha senha": manda o link por e-mail; depois, a pessoa escolhe a senha nova.
  pedirNovaSenha: (email: string) => Promise<string | null>;
  trocandoSenha: boolean;
  definirNovaSenha: (senha: string) => Promise<string | null>;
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
  if (m.includes('should be different')) return 'A senha nova precisa ser diferente da antiga.';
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
  const [trocandoSenha, setTrocandoSenha] = useState(veioDoLinkDeSenha);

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
    const { data } = supabase.auth.onAuthStateChange((evento, novaSessao) => {
      setSessao(novaSessao);
      if (evento === 'PASSWORD_RECOVERY') setTrocandoSenha(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const usuarioId = sessao?.user.id;

  // Fila de mudanças que ainda não chegaram na nuvem (fica guardada no aparelho).
  const filaRef = useRef<Envio[]>([]);
  const enviandoRef = useRef(false);
  const usuarioRef = useRef<string | undefined>(undefined);
  const semInternetRef = useRef(false);

  const avisarSemInternet = useCallback((sem: boolean) => {
    if (sem === semInternetRef.current) return;
    semInternetRef.current = sem;
    if (sem) setErroNuvem(AVISO_SEM_INTERNET);
    else setErroNuvem((atual) => (atual === AVISO_SEM_INTERNET ? null : atual));
  }, []);

  // Envia a fila, na ordem. Sem internet, para e tenta de novo mais tarde.
  const esvaziarFila = useCallback(async () => {
    const usuario = usuarioRef.current;
    if (enviandoRef.current || !usuario) return;
    enviandoRef.current = true;
    try {
      while (filaRef.current.length && usuarioRef.current === usuario) {
        const { error } = await executar(filaRef.current[0]);
        if (error && ehErroDeRede(error.message)) {
          avisarSemInternet(true);
          return;
        }
        // 23505 = "já existe": a mudança já tinha chegado antes; pode seguir.
        if (error && error.code !== '23505') {
          setErroNuvem('Não consegui salvar na nuvem: ' + traduzirErro(error.message));
        }
        filaRef.current = filaRef.current.slice(1);
        await AsyncStorage.setItem(chaveFila(usuario), JSON.stringify(filaRef.current));
      }
      avisarSemInternet(false);
    } finally {
      enviandoRef.current = false;
    }
  }, [avisarSemInternet]);

  // Tenta de novo quando a internet volta, quando o app volta para a tela e a cada 20 segundos.
  useEffect(() => {
    const tentar = () => {
      if (filaRef.current.length) esvaziarFila();
    };
    const intervalo = setInterval(tentar, 20000);
    const app = AppState.addEventListener('change', (e) => e === 'active' && tentar());
    const web = Platform.OS === 'web' && typeof window !== 'undefined';
    if (web) window.addEventListener('online', tentar);
    return () => {
      clearInterval(intervalo);
      app.remove();
      if (web) window.removeEventListener('online', tentar);
    };
  }, [esvaziarFila]);

  // Guarda uma cópia dos dados no aparelho sempre que eles mudam.
  useEffect(() => {
    if (usuarioId && dadosDaConta === usuarioId) {
      AsyncStorage.setItem(chaveCopia(usuarioId), JSON.stringify(estado)).catch(() => {});
    }
  }, [estado, dadosDaConta, usuarioId]);

  // 2) Quando alguém entra: mostra a cópia do aparelho na hora, envia o que ficou
  //    na fila e depois busca a versão da nuvem.
  useEffect(() => {
    usuarioRef.current = usuarioId;
    filaRef.current = [];
    semInternetRef.current = false;
    if (!usuarioId) return;
    let cancelado = false;
    (async () => {
      const [copiaTexto, filaTexto] = await Promise.all([
        AsyncStorage.getItem(chaveCopia(usuarioId)),
        AsyncStorage.getItem(chaveFila(usuarioId)),
      ]);
      if (cancelado) return;
      let temCopia = false;
      try {
        if (copiaTexto) {
          setEstado({ ...vazio, ...JSON.parse(copiaTexto) });
          setDadosDaConta(usuarioId);
          temCopia = true;
        }
        if (filaTexto) filaRef.current = [...JSON.parse(filaTexto), ...filaRef.current];
      } catch {
        // Cópia estragada: ignora e busca tudo da nuvem.
      }
      await esvaziarFila();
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
      if (erro) {
        if (ehErroDeRede(erro.message)) avisarSemInternet(true);
        else setErroNuvem('Não consegui carregar seus dados: ' + traduzirErro(erro.message));
        // Com a cópia do aparelho na tela, é melhor continuar com ela do que mostrar tudo vazio.
        if (temCopia) return;
      }
      // Se ainda tem mudança esperando para subir, a tela já tem a versão mais nova.
      if (filaRef.current.length && temCopia) return;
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
  }, [usuarioId, esvaziarFila, avisarSemInternet]);

  // Coloca uma mudança na fila (guardada no aparelho) e tenta enviar para a nuvem.
  const enviar = useCallback(
    (envio: Envio) => {
      const usuario = usuarioRef.current;
      if (!usuario) return;
      filaRef.current = [...filaRef.current, envio];
      AsyncStorage.setItem(chaveFila(usuario), JSON.stringify(filaRef.current))
        .catch(() => {})
        .then(() => esvaziarFila());
    },
    [esvaziarFila],
  );

  const carregado = !!usuarioId && dadosDaConta === usuarioId;
  const visivel = carregado ? estado : vazio;

  const valor = useMemo<Valor>(() => {
    function registrarDiaDeHoje() {
      const hoje = chaveDoDia(new Date());
      if (estadoRef.current.diasComLeitura.includes(hoje)) return;
      setEstado((e) => ({ ...e, diasComLeitura: [...e.diasComLeitura, hoje] }));
      enviar({ tabela: 'nerdout_dias_leitura', acao: 'upsert', dados: { dia: hoje }, ignorarRepetidos: true });
    }

    function salvarLivro(livro: Livro) {
      setEstado((e) => ({ ...e, livros: e.livros.map((l) => (l.id === livro.id ? livro : l)) }));
      enviar({ tabela: 'nerdout_livros', acao: 'update', dados: livroParaLinha(livro), id: livro.id });
    }

    function salvarTema(tema: Tema) {
      setEstado((e) => ({ ...e, temas: e.temas.map((t) => (t.id === tema.id ? tema : t)) }));
      enviar({ tabela: 'nerdout_temas', acao: 'update', dados: temaParaLinha(tema), id: tema.id });
    }

    function criarTema(tema: Tema) {
      setEstado((e) => ({ ...e, temas: [tema, ...e.temas] }));
      enviar({ tabela: 'nerdout_temas', acao: 'insert', dados: temaParaLinha(tema) });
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
        if (!error) setTrocandoSenha(false); // entrou com a senha: não precisa trocar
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
      async pedirNovaSenha(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: process.env.EXPO_PUBLIC_SITE_URL,
        });
        return error ? traduzirErro(error.message) : null;
      },
      trocandoSenha,
      async definirNovaSenha(senha) {
        const { error } = await supabase.auth.updateUser({ password: senha });
        if (error) return traduzirErro(error.message);
        setTrocandoSenha(false);
        return null;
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
        enviar({ tabela: 'nerdout_livros', acao: 'insert', dados: livroParaLinha(livro) });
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
        enviar({ tabela: 'nerdout_livros', acao: 'delete', id });
      },
      adicionarAnotacao(dados) {
        const anotacao: Anotacao = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
        setEstado((e) => ({ ...e, anotacoes: [anotacao, ...e.anotacoes] }));
        enviar({ tabela: 'nerdout_anotacoes', acao: 'insert', dados: anotacaoParaLinha(anotacao) });
        registrarDiaDeHoje();
      },
      removerAnotacao(id) {
        setEstado((e) => ({ ...e, anotacoes: e.anotacoes.filter((a) => a.id !== id) }));
        enviar({ tabela: 'nerdout_anotacoes', acao: 'delete', id });
      },
      marcarDiaDeLeitura: registrarDiaDeHoje,

      definirHobbies(hobbies) {
        setEstado((e) => ({ ...e, hobbies }));
        enviar({
          tabela: 'nerdout_perfil',
          acao: 'upsert',
          dados: { hobbies, atualizado_em: new Date().toISOString() },
        });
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
        const foto = estadoRef.current.temas.find((t) => t.id === id)?.detalhes?.foto;
        if (foto) apagarFoto(foto).catch(() => {});
        setEstado((e) => ({
          ...e,
          temas: e.temas.filter((t) => t.id !== id),
          registros: e.registros.filter((r) => r.temaId !== id),
        }));
        enviar({ tabela: 'nerdout_temas', acao: 'delete', id });
      },
      adicionarRegistro(dados) {
        const registro: Registro = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
        setEstado((e) => ({ ...e, registros: [registro, ...e.registros] }));
        enviar({ tabela: 'nerdout_registros', acao: 'insert', dados: registroParaLinha(registro) });
        registrarDiaDeHoje();
      },
      removerRegistro(id) {
        setEstado((e) => ({ ...e, registros: e.registros.filter((r) => r.id !== id) }));
        enviar({ tabela: 'nerdout_registros', acao: 'delete', id });
      },
    };
  }, [visivel, sessao, verificandoLogin, carregado, erroNuvem, enviar, trocandoSenha]);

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
