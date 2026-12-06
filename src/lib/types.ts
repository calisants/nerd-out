import type { TipoSugestao } from './hobbies';

// Os 3 lugares da estante onde um livro pode estar.
export type StatusLivro = 'quero-ler' | 'lendo' | 'lido';

export type Livro = {
  id: string;
  titulo: string;
  autor: string;
  capaUrl?: string;
  totalPaginas?: number;
  paginaAtual: number;
  genero?: string;
  status: StatusLivro;
  criadoEm: string; // data em formato ISO, ex.: "2026-12-05T23:50:00.000Z"
  terminadoEm?: string;
};

// Uma anotação é sempre ligada a um livro.
export type Anotacao = {
  id: string;
  livroId: string;
  tipo: 'reflexao' | 'citacao';
  texto: string;
  pagina?: number;
  criadoEm: string;
};

export const NOMES_STATUS: Record<StatusLivro, string> = {
  'quero-ler': 'Quero ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

// ---- Vários hobbies ----

export type StatusTema = 'quero' | 'explorando' | 'explorado';

export const NOMES_STATUS_TEMA: Record<StatusTema, string> = {
  quero: 'Quero explorar',
  explorando: 'Explorando',
  explorado: 'Explorado',
};

// Um tema é qualquer coisa que você quer explorar num hobby:
// um assunto para estudar, uma receita, um projeto ou uma experiência.
export type Tema = {
  id: string;
  categoria: string; // id do hobby, ex.: "mitologia"
  tipo: TipoSugestao;
  titulo: string;
  descricao?: string;
  status: StatusTema;
  progresso: number; // 0 a 100
  sugestaoId?: string;
  criadoEm: string;
  concluidoEm?: string;
  detalhes?: Record<string, string>; // respostas dos campos extras do hobby, ex.: { link: 'https://…' }
};

// Uma descoberta (algo que você aprendeu) ou reflexão (o que você pensou).
export type Registro = {
  id: string;
  temaId?: string;
  categoria: string;
  tipo: 'descoberta' | 'reflexao';
  texto: string;
  criadoEm: string;
};
