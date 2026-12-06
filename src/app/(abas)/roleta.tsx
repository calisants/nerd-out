// Roleta de desafios: para usar quando der vontade de abrir o TikTok.
// A roda tem uma fatia para cada hobby escolhido; cai um desafio curto daquele hobby.
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Roda, useRoleta } from '../../components/graficos';
import { Botao, Cartao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby } from '../../lib/hobbies';
import { cores } from '../../lib/tema';

// Fica fora do componente porque o sorteio é aleatório.
function sortear(hobbies: string[]) {
  const indice = Math.floor(Math.random() * hobbies.length);
  const h = hobby(hobbies[indice]);
  return { indice, hobbyId: h.id, desafio: h.desafios[Math.floor(Math.random() * h.desafios.length)] };
}

export default function Roleta() {
  const { hobbies, marcarDiaDeLeitura } = useDados();
  const roleta = useRoleta(hobbies.length);
  const [resultado, setResultado] = useState<{ hobbyId: string; desafio: string } | null>(null);
  const [feito, setFeito] = useState(false);

  function girar() {
    if (!hobbies.length) return;
    const r = sortear(hobbies);
    setResultado(null);
    setFeito(false);
    roleta.girar(r.indice, () => setResultado({ hobbyId: r.hobbyId, desafio: r.desafio }));
  }

  const h = resultado ? hobby(resultado.hobbyId) : null;

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.explicacao}>Bateu vontade de rolar o feed? Gire a roleta e faça um desafio curto no lugar.</Text>

      <View style={{ paddingTop: 8 }}>
        <Roda
          fatias={hobbies.map((id) => ({ rotulo: hobby(id).emoji, cor: hobby(id).cor }))}
          giro={roleta.giro}
          tamanho={250}
        />
      </View>

      <Botao texto={roleta.girando ? 'Girando…' : 'Girar a roleta'} onPress={girar} desativado={roleta.girando} />

      {resultado && h && (
        <Cartao style={{ borderColor: h.corForte, borderWidth: 2 }}>
          <Text style={[s.rotulo, { color: h.corForte }]}>
            {h.emoji} Desafio de {h.nome}
          </Text>
          <Text style={s.desafio}>{resultado.desafio}</Text>
          {feito ? (
            <Text style={s.parabens}>Boa! Hoje já conta na sua sequência. 🎉</Text>
          ) : (
            <Botao
              texto="Fiz!"
              variante="secundario"
              onPress={() => {
                marcarDiaDeLeitura();
                setFeito(true);
              }}
            />
          )}
        </Cartao>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 20, maxWidth: 720, width: '100%', alignSelf: 'center' },
  explicacao: { fontSize: 16, color: cores.texto, lineHeight: 22 },
  rotulo: { fontSize: 13, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
  desafio: { fontSize: 20, fontWeight: '700', color: cores.texto, marginBottom: 14 },
  parabens: { fontSize: 15, color: cores.verdeForte, fontWeight: '600' },
});
