// Desafios curtos da roleta: coisas de 5 a 15 minutos para fazer no lugar de rolar o feed.
export const DESAFIOS = [
  { cor: 'lilas', texto: 'Leia 10 páginas agora' },
  { cor: 'rosa', texto: 'Anote uma frase que te marcou' },
  { cor: 'verde', texto: 'Leia por 15 minutos sem o celular por perto' },
  { cor: 'amarelo', texto: 'Escreva em 3 linhas o que aconteceu no último capítulo' },
  { cor: 'lilas', texto: 'Releia a primeira página do livro que você está lendo' },
  { cor: 'rosa', texto: 'Escolha o próximo livro da sua lista "Quero ler"' },
  { cor: 'verde', texto: 'Leia até o fim do capítulo atual' },
  { cor: 'amarelo', texto: 'Anote uma palavra nova que você aprendeu lendo' },
] as const;

export type CorDesafio = (typeof DESAFIOS)[number]['cor'];
