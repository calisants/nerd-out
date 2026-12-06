// Guarda os livros e as anotações no próprio aparelho (no site, fica no navegador).
// Toda a leitura e escrita de dados passa por este arquivo. Assim, quando formos
// ligar o login e a nuvem (Supabase), só este arquivo muda: as telas continuam iguais.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { chaveDoDia } from './datas';
import type { Anotacao, Livro, StatusLivro } from './types';

const CHAVE = 'nerd-out:v1';

type Estado = {
  livros: Livro[];
  anotacoes: Anotacao[];
  diasComLeitura: string[]; // ex.: ["2026-12-04", "2026-12-05"]
};

type Acoes = {
  carregado: boolean;
  adicionarLivro: (dados: Omit<Livro, 'id' | 'criadoEm' | 'paginaAtual'> & { paginaAtual?: number }) => Livro;
  atualizarLivro: (id: string, mudancas: Partial<Livro>) => void;
  mudarStatus: (id: string, status: StatusLivro) => void;
  atualizarPagina: (id: string, pagina: number) => void;
  removerLivro: (id: string) => void;
  adicionarAnotacao: (dados: Omit<Anotacao, 'id' | 'criadoEm'>) => void;
  removerAnotacao: (id: string) => void;
  marcarDiaDeLeitura: () => void;
};

const vazio: Estado = { livros: [], anotacoes: [], diasComLeitura: [] };
const Contexto = createContext<(Estado & Acoes) | null>(null);

function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function comDiaDeHoje(dias: string[]) {
  const hoje = chaveDoDia(new Date());
  return dias.includes(hoje) ? dias : [...dias, hoje];
}

export function ProvedorDeDados({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(vazio);
  const [carregado, setCarregado] = useState(false);

  // 1) Ao abrir o app, lê o que estava salvo.
  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((texto) => {
        if (texto) setEstado({ ...vazio, ...JSON.parse(texto) });
      })
      .finally(() => setCarregado(true));
  }, []);

  // 2) Sempre que algo muda, salva de novo.
  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE, JSON.stringify(estado));
  }, [estado, carregado]);

  const acoes = useMemo<Acoes>(
    () => ({
      carregado,
      adicionarLivro(dados) {
        const livro: Livro = {
          ...dados,
          id: novoId(),
          paginaAtual: dados.paginaAtual ?? 0,
          criadoEm: new Date().toISOString(),
          terminadoEm: dados.status === 'lido' ? new Date().toISOString() : undefined,
        };
        setEstado((e) => ({ ...e, livros: [livro, ...e.livros] }));
        return livro;
      },
      atualizarLivro(id, mudancas) {
        setEstado((e) => ({
          ...e,
          livros: e.livros.map((l) => (l.id === id ? { ...l, ...mudancas } : l)),
        }));
      },
      mudarStatus(id, status) {
        setEstado((e) => ({
          ...e,
          livros: e.livros.map((l) => {
            if (l.id !== id) return l;
            const terminou = status === 'lido';
            return {
              ...l,
              status,
              terminadoEm: terminou ? new Date().toISOString() : undefined,
              paginaAtual: terminou && l.totalPaginas ? l.totalPaginas : l.paginaAtual,
            };
          }),
        }));
      },
      atualizarPagina(id, pagina) {
        setEstado((e) => ({
          ...e,
          diasComLeitura: comDiaDeHoje(e.diasComLeitura),
          livros: e.livros.map((l) => {
            if (l.id !== id) return l;
            const limite = l.totalPaginas ?? Number.MAX_SAFE_INTEGER;
            const nova = Math.max(0, Math.min(pagina, limite));
            return { ...l, paginaAtual: nova, status: l.status === 'quero-ler' && nova > 0 ? 'lendo' : l.status };
          }),
        }));
      },
      removerLivro(id) {
        setEstado((e) => ({
          ...e,
          livros: e.livros.filter((l) => l.id !== id),
          anotacoes: e.anotacoes.filter((a) => a.livroId !== id),
        }));
      },
      adicionarAnotacao(dados) {
        const anotacao: Anotacao = { ...dados, id: novoId(), criadoEm: new Date().toISOString() };
        setEstado((e) => ({
          ...e,
          anotacoes: [anotacao, ...e.anotacoes],
          diasComLeitura: comDiaDeHoje(e.diasComLeitura),
        }));
      },
      removerAnotacao(id) {
        setEstado((e) => ({ ...e, anotacoes: e.anotacoes.filter((a) => a.id !== id) }));
      },
      marcarDiaDeLeitura() {
        setEstado((e) => ({ ...e, diasComLeitura: comDiaDeHoje(e.diasComLeitura) }));
      },
    }),
    [carregado]
  );

  return <Contexto.Provider value={{ ...estado, ...acoes }}>{children}</Contexto.Provider>;
}

export function useDados() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useDados precisa estar dentro de <ProvedorDeDados>');
  return valor;
}
