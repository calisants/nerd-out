// Transforma uma data ISO em "dia" (AAAA-MM-DD) no fuso da pessoa.
export function chaveDoDia(d: Date): string {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Sequência = quantos dias seguidos, até hoje (ou até ontem), têm alguma atividade.
export function calcularSequencia(diasComAtividade: Set<string>): number {
  const dia = new Date();
  if (!diasComAtividade.has(chaveDoDia(dia))) {
    dia.setDate(dia.getDate() - 1); // ainda dá tempo de ler hoje: conta a partir de ontem
  }
  let total = 0;
  while (diasComAtividade.has(chaveDoDia(dia))) {
    total++;
    dia.setDate(dia.getDate() - 1);
  }
  return total;
}
