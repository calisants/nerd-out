// Contas da tela "Minha jornada": tudo o que você já fez, por período, e as conquistas.
// "Feito" = livro marcado como lido + tema em "Feitos" (inclui o que você registrou em "Já fiz").
import { deNovoDe, notaDe, situacaoDe } from './avaliacao';
import { chaveDoDia } from './datas';
import { HOBBIES } from './hobbies';
import type { Anotacao, Livro, Registro, Tema } from './types';

export type Feito = {
  id: string;
  titulo: string;
  categoria: string; // id do hobby
  quando: string; // data ISO em que foi feito
  href: string;
  ehProjeto: boolean;
  parei: boolean; // abandonou / parou no meio: aparece na linha do tempo, mas não conta nos números
  nota: number; // 0 = sem nota
  deNovo: boolean | null;
};

export type Periodo = 'mes' | 'ano' | 'tudo';

export const NOMES_PERIODO: Record<Periodo, string> = { mes: 'Este mês', ano: 'Este ano', tudo: 'Tudo' };

export function listarFeitos(livros: Livro[], temas: Tema[]): Feito[] {
  return [
    ...livros
      .filter((l) => l.status === 'lido')
      .map((l) => ({
        id: l.id,
        titulo: l.titulo,
        categoria: 'leitura',
        quando: l.terminadoEm ?? l.criadoEm,
        href: `/livro/${l.id}`,
        ehProjeto: false,
        parei: false,
        nota: 0,
        deNovo: null,
      })),
    ...temas
      .filter((t) => t.status === 'explorado')
      .map((t) => ({
        id: t.id,
        titulo: t.titulo,
        categoria: t.categoria,
        quando: t.concluidoEm ?? t.criadoEm,
        href: `/tema/${t.id}`,
        ehProjeto: t.tipo === 'projeto',
        parei: situacaoDe(t) === 'parei',
        nota: notaDe(t),
        deNovo: deNovoDe(t),
      })),
  ].sort((a, b) => b.quando.localeCompare(a.quando));
}

export function noPeriodo(iso: string, periodo: Periodo, hoje = new Date()): boolean {
  if (periodo === 'tudo') return true;
  const d = new Date(iso);
  if (d.getFullYear() !== hoje.getFullYear()) return false;
  return periodo === 'ano' || d.getMonth() === hoje.getMonth();
}

// Quantos feitos por hobby, na ordem do catálogo. Ex.: [{ hobbyId: 'leitura', total: 3 }]
export function contarPorHobby(feitos: Feito[]) {
  const contam = feitos.filter((f) => !f.parei);
  return HOBBIES.map((h) => ({ hobbyId: h.id, total: contam.filter((f) => f.categoria === h.id).length })).filter(
    (x) => x.total > 0,
  );
}

// Agrupa por mês para a linha do tempo. Ex.: "dezembro de 2026".
export function agruparPorMes(feitos: Feito[]) {
  const grupos: { mes: string; itens: Feito[] }[] = [];
  for (const f of feitos) {
    const mes = new Date(f.quando).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.mes === mes) ultimo.itens.push(f);
    else grupos.push({ mes, itens: [f] });
  }
  return grupos;
}

// Maior número de dias seguidos com alguma atividade (não precisa ser agora).
export function maiorSequencia(dias: string[]): number {
  const conjunto = new Set(dias);
  let maior = 0;
  for (const dia of conjunto) {
    const d = new Date(`${dia}T12:00:00`);
    d.setDate(d.getDate() - 1);
    if (conjunto.has(chaveDoDia(d))) continue; // só começa a contar no primeiro dia de cada sequência
    let total = 1;
    d.setDate(d.getDate() + 2);
    while (conjunto.has(chaveDoDia(d))) {
      total++;
      d.setDate(d.getDate() + 1);
    }
    maior = Math.max(maior, total);
  }
  return maior;
}

export type Conquista = {
  id: string;
  emoji: string;
  titulo: string;
  comoGanhar: string;
  atual: number;
  meta: number;
};

export function calcularConquistas(dados: {
  livros: Livro[];
  temas: Tema[];
  registros: Registro[];
  anotacoes: Anotacao[];
  diasComLeitura: string[];
}): Conquista[] {
  const todos = listarFeitos(dados.livros, dados.temas);
  const feitos = todos.filter((f) => !f.parei);
  const cincoEstrelas = todos.filter((f) => f.nota === 5).length;
  const fariaDeNovo = todos.filter((f) => f.deNovo === true).length;
  const de = (hobbyId: string) => feitos.filter((f) => f.categoria === hobbyId);
  const apps = de('ia').filter((f) => f.ehProjeto).length;
  const livrosLidos = de('leitura').length;
  const hobbiesDiferentes = new Set(feitos.map((f) => f.categoria)).size;
  const descobertas = dados.registros.filter((r) => r.tipo === 'descoberta').length + dados.anotacoes.length;
  const sequencia = maiorSequencia(dados.diasComLeitura);

  return [
    {
      id: 'primeiro-passo',
      emoji: '🌱',
      titulo: 'Primeiro passo',
      comoGanhar: 'Faça 1 coisa em qualquer hobby',
      atual: feitos.length,
      meta: 1,
    },
    {
      id: 'primeiro-app',
      emoji: '🤖',
      titulo: 'Primeiro app criado',
      comoGanhar: 'Registre 1 app em Engenheira de IA',
      atual: apps,
      meta: 1,
    },
    {
      id: 'criadora-apps',
      emoji: '🚀',
      titulo: 'Criadora de apps',
      comoGanhar: 'Registre 3 apps em Engenheira de IA',
      atual: apps,
      meta: 3,
    },
    {
      id: 'primeiro-livro',
      emoji: '📖',
      titulo: 'Primeiro livro lido',
      comoGanhar: 'Marque 1 livro como lido',
      atual: livrosLidos,
      meta: 1,
    },
    {
      id: 'dez-livros',
      emoji: '📚',
      titulo: '10 livros lidos',
      comoGanhar: 'Marque 10 livros como lidos',
      atual: livrosLidos,
      meta: 10,
    },
    {
      id: 'mao-na-massa',
      emoji: '🍳',
      titulo: 'Mão na massa',
      comoGanhar: 'Faça 5 coisas em Culinária',
      atual: de('culinaria').length,
      meta: 5,
    },
    {
      id: 'exploradora',
      emoji: '🧭',
      titulo: 'Exploradora',
      comoGanhar: 'Faça algo em 3 hobbies diferentes',
      atual: hobbiesDiferentes,
      meta: 3,
    },
    {
      id: 'curiosa',
      emoji: '💡',
      titulo: 'Curiosa',
      comoGanhar: 'Anote 10 descobertas ou anotações',
      atual: descobertas,
      meta: 10,
    },
    {
      id: 'semana',
      emoji: '🔥',
      titulo: 'Uma semana seguida',
      comoGanhar: 'Registre algo 7 dias seguidos',
      atual: sequencia,
      meta: 7,
    },
    {
      id: 'cinco-estrelas',
      emoji: '⭐',
      titulo: 'Cinco estrelas',
      comoGanhar: 'Dê 5 estrelas para algo',
      atual: cincoEstrelas,
      meta: 1,
    },
    {
      id: 'favoritos',
      emoji: '💜',
      titulo: 'Coleção de favoritos',
      comoGanhar: 'Marque 5 coisas que faria de novo',
      atual: fariaDeNovo,
      meta: 5,
    },
    {
      id: 'dez-feitos',
      emoji: '🏆',
      titulo: '10 coisas feitas',
      comoGanhar: 'Chegue a 10 coisas feitas',
      atual: feitos.length,
      meta: 10,
    },
    {
      id: 'vinte-cinco',
      emoji: '🌟',
      titulo: '25 coisas feitas',
      comoGanhar: 'Chegue a 25 coisas feitas',
      atual: feitos.length,
      meta: 25,
    },
  ];
}
