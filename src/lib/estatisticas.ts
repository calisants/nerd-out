// Contas do painel do Início, juntando livros e temas de todos os hobbies.
import { HOBBIES, Sugestao } from './hobbies';
import type { Livro, Tema } from './types';

export function itensPorHobby(livros: Livro[], temas: Tema[]) {
  const contagem: Record<string, number> = {};
  if (livros.length) contagem.leitura = livros.length;
  temas.forEach((t) => {
    contagem[t.categoria] = (contagem[t.categoria] ?? 0) + 1;
  });
  return contagem;
}

export function temasExplorados(livros: Livro[], temas: Tema[]) {
  return livros.filter((l) => l.status === 'lido').length + temas.filter((t) => t.status === 'explorado').length;
}

export function hobbyFavorito(livros: Livro[], temas: Tema[]) {
  const contagem = itensPorHobby(livros, temas);
  const id = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0]?.[0];
  return HOBBIES.find((h) => h.id === id);
}

// Sugestões dos hobbies escolhidos que ainda não foram salvas, misturando os hobbies.
export function sugestoesPara(hobbies: string[], temas: Tema[], limite = 3) {
  const salvas = new Set(temas.map((t) => t.sugestaoId).filter(Boolean));
  const listas = HOBBIES.filter((h) => hobbies.includes(h.id)).map((h) =>
    h.sugestoes.filter((s) => !salvas.has(s.id)).map((s) => ({ hobbyId: h.id, sugestao: s })),
  );
  const resultado: { hobbyId: string; sugestao: Sugestao }[] = [];
  // Pega uma de cada hobby por vez, para não ficar tudo do mesmo.
  for (let i = 0; resultado.length < limite && listas.some((l) => l.length > i); i++) {
    for (const l of listas) {
      if (l[i] && resultado.length < limite) resultado.push(l[i]);
    }
  }
  return resultado;
}
