// Retrospectiva do ano: um resumo do que você fez em um ano, para guardar ou compartilhar.
// Ex.: "Em 2026 você leu 12 livros, fez 4 receitas e criou 3 apps e projetos."
import { hobby } from './hobbies';
import { calcularConquistas, contarPorHobby, listarFeitos, maiorSequencia } from './jornada';
import type { Anotacao, Livro, Registro, Tema } from './types';

// Como dizer o que foi feito em cada hobby ("você leu", "você criou"...).
const VERBO: Record<string, string> = {
  leitura: 'leu',
  series: 'assistiu',
  culinaria: 'fez',
  mitologia: 'estudou',
  historia: 'estudou',
  arte: 'terminou',
  musica: 'fez',
  manuais: 'terminou',
  ia: 'criou',
};
const COMPLEMENTO: Record<string, string> = {
  historia: ' de história',
  musica: ' na música',
  manuais: ' de atividades manuais',
};

export function fraseDoHobby(hobbyId: string, total: number) {
  const h = hobby(hobbyId);
  const unidade = total === 1 ? h.unidade[0] : h.unidade[1];
  return `${VERBO[hobbyId] ?? 'fez'} ${total} ${unidade}${COMPLEMENTO[hobbyId] ?? ''}`;
}

// "a, b e c"
function juntar(partes: string[]) {
  if (partes.length <= 1) return partes.join('');
  return partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1];
}

export function anosComAtividade(livros: Livro[], temas: Tema[]): number[] {
  const anos = new Set([new Date().getFullYear()]);
  for (const f of listarFeitos(livros, temas)) anos.add(new Date(f.quando).getFullYear());
  return [...anos].sort((a, b) => b - a);
}

export function calcularRetrospectiva(
  dados: { livros: Livro[]; temas: Tema[]; registros: Registro[]; anotacoes: Anotacao[]; diasComLeitura: string[] },
  ano: number,
) {
  const doAno = (iso: string) => new Date(iso).getFullYear() === ano;
  const feitos = listarFeitos(dados.livros, dados.temas).filter((f) => doAno(f.quando) && !f.parei);
  const porHobby = contarPorHobby(feitos).sort((a, b) => b.total - a.total);

  // Mês com mais coisas feitas, ex.: "março".
  const porMes = new Array(12).fill(0);
  for (const f of feitos) porMes[new Date(f.quando).getMonth()]++;
  const maior = Math.max(...porMes);
  const mesMaisAtivo =
    maior > 0 ? new Date(ano, porMes.indexOf(maior), 1).toLocaleDateString('pt-BR', { month: 'long' }) : null;

  const comNota = feitos.filter((f) => f.nota > 0);
  const media = comNota.length ? comNota.reduce((a, f) => a + f.nota, 0) / comNota.length : 0;
  const favoritos = feitos.filter((f) => f.nota === 5).slice(0, 5);
  const fariaDeNovo = feitos.filter((f) => f.deNovo === true).length;
  const descobertas =
    dados.registros.filter((r) => doAno(r.criadoEm)).length + dados.anotacoes.filter((a) => doAno(a.criadoEm)).length;
  const diasDoAno = dados.diasComLeitura.filter((d) => d.startsWith(`${ano}-`));
  const conquistas = calcularConquistas(dados);
  const ganhas = conquistas.filter((c) => c.atual >= c.meta);

  const frase = porHobby.length
    ? `Em ${ano} você ${juntar(porHobby.map((p) => fraseDoHobby(p.hobbyId, p.total)))}.`
    : `Em ${ano} você ainda não registrou nada feito. Que tal começar hoje?`;

  return {
    ano,
    frase,
    total: feitos.length,
    porHobby,
    mesMaisAtivo,
    media,
    favoritos,
    fariaDeNovo,
    descobertas,
    diasAtivos: diasDoAno.length,
    maiorSequencia: maiorSequencia(diasDoAno),
    conquistasGanhas: ganhas,
    totalConquistas: conquistas.length,
  };
}

export type Retrospectiva = ReturnType<typeof calcularRetrospectiva>;

// Texto para copiar ou compartilhar.
export function textoParaCompartilhar(r: Retrospectiva) {
  const linhas = [`✨ Minha retrospectiva ${r.ano} no Nerd Out`, '', r.frase];
  if (r.total) linhas.push(`🏆 ${r.total} ${r.total === 1 ? 'coisa feita' : 'coisas feitas'}`);
  if (r.mesMaisAtivo) linhas.push(`📅 Mês mais ativo: ${r.mesMaisAtivo}`);
  if (r.media) linhas.push(`⭐ Nota média: ${r.media.toFixed(1).replace('.', ',')}`);
  if (r.descobertas)
    linhas.push(`💡 ${r.descobertas} ${r.descobertas === 1 ? 'descoberta anotada' : 'descobertas anotadas'}`);
  if (r.maiorSequencia > 1) linhas.push(`🔥 ${r.maiorSequencia} dias seguidos`);
  if (r.conquistasGanhas.length) linhas.push(`🎖️ Conquistas: ${r.conquistasGanhas.map((c) => c.emoji).join(' ')}`);
  return linhas.join('\n');
}
