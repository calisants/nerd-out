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
