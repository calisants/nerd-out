// Tela 5: Roleta de desafios. Para usar quando der vontade de abrir o TikTok.
import { useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { DESAFIOS } from '../../lib/desafios';
import { cores } from '../../lib/tema';

const TAMANHO = 240;
const CORES_FATIA = [cores.lilas, cores.rosa, cores.verde, cores.amarelo];
const CORES_FORTES: Record<string, string> = {
  lilas: cores.lilasForte,
  rosa: cores.rosaForte,
  verde: cores.verdeForte,
  amarelo: cores.amareloForte,
};

// Fica fora do componente porque sorteio é aleatório (não deve rodar ao desenhar a tela).
function sortear() {
  return {
    indice: Math.floor(Math.random() * DESAFIOS.length),
    voltasExtras: 3 + Math.random() * 2, // 3 a 5 voltas, para parecer de verdade
  };
}

export default function Roleta() {
  const { marcarDiaDeLeitura } = useDados();
  const [giro] = useState(() => new Animated.Value(0));
  const [voltas, setVoltas] = useState(0);
  const [girando, setGirando] = useState(false);
  const [sorteado, setSorteado] = useState<number | null>(null);
  const [feito, setFeito] = useState(false);

  function girar() {
    const { indice, voltasExtras } = sortear();
    const destino = voltas + voltasExtras;
    setVoltas(destino);
    setGirando(true);
    setSorteado(null);
    setFeito(false);
    Animated.timing(giro, {
      toValue: destino,
      duration: 1800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => {
      setGirando(false);
      setSorteado(indice);
    });
  }

  const rotacao = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const desafio = sorteado !== null ? DESAFIOS[sorteado] : null;

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.explicacao}>
        Bateu vontade de rolar o feed? Gire a roleta e faça um desafio curto de leitura no lugar.
      </Text>

      <View style={s.areaRoleta}>
        <View style={s.ponteiro} />
        <Animated.View style={[s.roda, { transform: [{ rotate: rotacao }] }]}>
          {CORES_FATIA.map((cor, i) => (
            <View
              key={cor}
              style={[
                s.fatia,
                { backgroundColor: cor, top: i < 2 ? 0 : TAMANHO / 2, left: i % 2 === 0 ? 0 : TAMANHO / 2 },
              ]}
            />
          ))}
          <View style={s.centro}>
            <Text style={{ fontSize: 28 }}>📖</Text>
          </View>
        </Animated.View>
      </View>

      <Botao texto={girando ? 'Girando…' : 'Girar a roleta'} onPress={girar} desativado={girando} />

      {desafio && (
        <Cartao style={{ borderColor: CORES_FORTES[desafio.cor], borderWidth: 2 }}>
          <Text style={s.rotulo}>Seu desafio</Text>
          <Text style={s.desafio}>{desafio.texto}</Text>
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
  areaRoleta: { alignItems: 'center', paddingTop: 12 },
  ponteiro: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: cores.lilasForte,
    marginBottom: -6,
    zIndex: 1,
  },
  roda: {
    width: TAMANHO,
    height: TAMANHO,
    borderRadius: TAMANHO / 2,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fatia: { position: 'absolute', width: TAMANHO / 2, height: TAMANHO / 2 },
  centro: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotulo: { fontSize: 13, color: cores.textoSuave, marginBottom: 4 },
  desafio: { fontSize: 20, fontWeight: '700', color: cores.texto, marginBottom: 14 },
  parabens: { fontSize: 15, color: cores.verdeForte, fontWeight: '600' },
});
