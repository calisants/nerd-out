// Roleta: para usar quando der vontade de abrir o TikTok.
// A roda tem uma fatia para cada hobby escolhido. Dá para sortear de dois jeitos:
// - Desafio rápido: algo curto para fazer agora. O "Fiz!" fica guardado na Minha jornada.
// - Ideia para explorar: uma sugestão maior, que dá para salvar em "Meus temas".
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Roda, useRoleta } from '../../components/graficos';
import { Botao, Cartao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby, NOMES_TIPO, Sugestao } from '../../lib/hobbies';
import { cores } from '../../lib/tema';

type Modo = 'desafio' | 'ideia';
type Resultado =
  | { modo: 'desafio'; hobbyId: string; desafio: string }
  | { modo: 'ideia'; hobbyId: string; sugestao: Sugestao };

// Fica fora do componente porque o sorteio é aleatório.
function sortear(modo: Modo, hobbies: string[], salvas: Set<string>): { indice: number; resultado: Resultado } {
  const indice = Math.floor(Math.random() * hobbies.length);
  const h = hobby(hobbies[indice]);
  if (modo === 'desafio') {
    return {
      indice,
      resultado: { modo, hobbyId: h.id, desafio: h.desafios[Math.floor(Math.random() * h.desafios.length)] },
    };
  }
  // Ideias: de preferência uma que ainda não foi salva.
  const naoSalvas = h.sugestoes.filter((x) => !salvas.has(x.id));
  const lista = naoSalvas.length ? naoSalvas : h.sugestoes;
  return { indice, resultado: { modo, hobbyId: h.id, sugestao: lista[Math.floor(Math.random() * lista.length)] } };
}

const MODOS: { valor: Modo; nome: string; explicacao: string }[] = [
  {
    valor: 'desafio',
    nome: '⚡ Desafio rápido',
    explicacao: 'Bateu vontade de rolar o feed? Gire e faça um desafio curto no lugar.',
  },
  {
    valor: 'ideia',
    nome: '💡 Ideia para explorar',
    explicacao: 'Gire para sortear um tema, receita ou projeto. Se gostar, salve em “Meus temas”.',
  },
];

export default function Roleta() {
  const { hobbies, temas, registrarFeito, salvarSugestao } = useDados();
  const roleta = useRoleta(hobbies.length);
  const [modo, setModo] = useState<Modo>('desafio');
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [feito, setFeito] = useState(false);
  const salvas = new Set(temas.map((t) => t.sugestaoId).filter(Boolean) as string[]);

  function girar() {
    if (!hobbies.length) return;
    const r = sortear(modo, hobbies, salvas);
    setResultado(null);
    setFeito(false);
    roleta.girar(r.indice, () => setResultado(r.resultado));
  }

  function fiz() {
    if (resultado?.modo !== 'desafio') return;
    // Vira um registro em "Feitos" e aparece na Minha jornada.
    registrarFeito({
      categoria: resultado.hobbyId,
      tipo: 'experiencia',
      titulo: resultado.desafio,
      detalhes: { origem: 'desafio' },
      concluidoEm: new Date().toISOString(),
      situacao: 'feito',
    });
    setFeito(true);
  }

  const h = resultado ? hobby(resultado.hobbyId) : null;
  const explicacao = MODOS.find((m) => m.valor === modo)!.explicacao;

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <View style={s.modos}>
        {MODOS.map((m) => {
          const ativo = m.valor === modo;
          return (
            <Pressable
              key={m.valor}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativo }}
              onPress={() => {
                if (roleta.girando) return;
                setModo(m.valor);
                setResultado(null);
              }}
              style={[s.modo, ativo && s.modoAtivo]}
            >
              <Text style={[s.modoTexto, ativo && { fontWeight: '700' }]}>{m.nome}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={s.explicacao}>{explicacao}</Text>

      <View style={{ paddingTop: 8 }}>
        <Roda
          fatias={hobbies.map((id) => ({ rotulo: hobby(id).emoji, cor: hobby(id).cor }))}
          giro={roleta.giro}
          tamanho={250}
        />
      </View>

      <Botao texto={roleta.girando ? 'Girando…' : 'Girar a roleta'} onPress={girar} desativado={roleta.girando} />

      {resultado?.modo === 'desafio' && h && (
        <Cartao style={{ borderColor: h.corForte, borderWidth: 2 }}>
          <Text style={[s.rotulo, { color: h.corForte }]}>
            {h.emoji} Desafio de {h.nome}
          </Text>
          <Text style={s.desafio}>{resultado.desafio}</Text>
          {feito ? (
            <Text style={s.parabens}>Boa! Ficou guardado na sua jornada. 🎉</Text>
          ) : (
            <Botao texto="Fiz!" variante="secundario" onPress={fiz} />
          )}
        </Cartao>
      )}

      {resultado?.modo === 'ideia' && h && (
        <Cartao style={{ borderColor: h.corForte, borderWidth: 2 }}>
          <Text style={[s.rotulo, { color: h.corForte }]}>
            {h.emoji} {NOMES_TIPO[resultado.sugestao.tipo]}
          </Text>
          <Text style={s.desafio}>{resultado.sugestao.titulo}</Text>
          <Text style={s.descricao}>{resultado.sugestao.descricao}</Text>
          {salvas.has(resultado.sugestao.id) ? (
            <Text style={s.parabens}>Já está nos seus temas ✓</Text>
          ) : (
            <Botao
              texto="Salvar ideia"
              variante="secundario"
              onPress={() => salvarSugestao(resultado.hobbyId, resultado.sugestao)}
            />
          )}
        </Cartao>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  modos: { flexDirection: 'row', gap: 6 },
  modo: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    alignItems: 'center',
  },
  modoAtivo: { backgroundColor: cores.lilas, borderColor: cores.lilasForte },
  modoTexto: { fontSize: 14, color: cores.texto },
  explicacao: { fontSize: 16, color: cores.texto, lineHeight: 22 },
  rotulo: { fontSize: 13, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
  desafio: { fontSize: 20, fontWeight: '700', color: cores.texto, marginBottom: 8 },
  descricao: { fontSize: 15, color: cores.textoSuave, lineHeight: 21, marginBottom: 12 },
  parabens: { fontSize: 15, color: cores.verdeForte, fontWeight: '600' },
});
