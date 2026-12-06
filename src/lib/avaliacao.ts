// Como foi: situação (ex.: Lendo / Li / Abandonei), nota em estrelas e "faria de novo?".
// Tudo fica em tema.detalhes, para não precisar mudar o banco:
//   detalhes.nota = '1' a '5', detalhes.deNovo = 'sim' | 'nao', detalhes.situacao = 'parei' (só quando parou).
import type { Situacao } from './hobbies';
import type { StatusTema, Tema } from './types';

export function notaDe(t: Pick<Tema, 'detalhes'>): number {
  const n = Math.round(Number(t.detalhes?.nota));
  return n >= 1 && n <= 5 ? n : 0;
}

export function deNovoDe(t: Pick<Tema, 'detalhes'>): boolean | null {
  const v = t.detalhes?.deNovo;
  return v === 'sim' ? true : v === 'nao' ? false : null;
}

// 'quero' = ainda só uma ideia. As outras são as do hobby (ex.: Lendo / Li / Abandonei).
export function situacaoDe(t: Pick<Tema, 'status' | 'detalhes'>): 'quero' | Situacao {
  if (t.status === 'quero') return 'quero';
  if (t.status === 'explorando') return 'andamento';
  return t.detalhes?.situacao === 'parei' ? 'parei' : 'feito';
}

export function statusDaSituacao(s: 'quero' | Situacao): StatusTema {
  return s === 'quero' ? 'quero' : s === 'andamento' ? 'explorando' : 'explorado';
}

export function estrelas(n: number): string {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}
