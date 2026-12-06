// Desenhos feitos com SVG: a roda da roleta e o gráfico de rosca do repertório.
import { useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { cores } from '../lib/tema';

type Fatia = { rotulo: string; cor: string };

function pontoNoCirculo(cx: number, cy: number, r: number, angulo: number) {
  // ângulo 0 = topo, crescendo no sentido do relógio
  const rad = ((angulo - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function caminhoFatia(cx: number, cy: number, r: number, inicio: number, fim: number) {
  if (fim - inicio >= 359.999) {
    // uma fatia só = círculo inteiro
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
  }
  const a = pontoNoCirculo(cx, cy, r, inicio);
  const b = pontoNoCirculo(cx, cy, r, fim);
  const grande = fim - inicio > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 ${grande} 1 ${b.x} ${b.y} Z`;
}

// ---------------- Roda da roleta ----------------
// Gira e para com a fatia sorteada embaixo do ponteiro (no topo).
export function useRoleta(quantidade: number) {
  const [giro] = useState(() => new Animated.Value(0));
  const [anguloAtual, setAnguloAtual] = useState(0);
  const [girando, setGirando] = useState(false);

  function girar(indice: number, aoParar: () => void) {
    const passo = 360 / Math.max(1, quantidade);
    // Centro da fatia sorteada precisa terminar no topo (0°).
    const centro = indice * passo + passo / 2;
    const voltasExtras = 3 + Math.floor(Math.random() * 3);
    const base = Math.ceil(anguloAtual / 360) * 360;
    const destino = base + voltasExtras * 360 + (360 - centro);
    setAnguloAtual(destino);
    setGirando(true);
    Animated.timing(giro, {
      toValue: destino,
      duration: 2000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => {
      setGirando(false);
      aoParar();
    });
  }

  return { giro, girando, girar };
}

export function Roda({ fatias, giro, tamanho = 220 }: { fatias: Fatia[]; giro: Animated.Value; tamanho?: number }) {
  const r = tamanho / 2;
  const passo = 360 / Math.max(1, fatias.length);
  const rotacao = giro.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={s.ponteiro} />
      <Animated.View style={{ width: tamanho, height: tamanho, transform: [{ rotate: rotacao }] }}>
        <Svg width={tamanho} height={tamanho}>
          {fatias.map((f, i) => {
            const inicio = i * passo;
            const meio = pontoNoCirculo(r, r, r * 0.64, inicio + passo / 2);
            return (
              <G key={f.rotulo + i}>
                <Path
                  d={caminhoFatia(r, r, r - 2, inicio, inicio + passo)}
                  fill={f.cor}
                  stroke={cores.cartao}
                  strokeWidth={2}
                />
                <SvgText
                  x={meio.x}
                  y={meio.y}
                  fontSize={fatias.length > 6 ? 18 : 22}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                >
                  {f.rotulo}
                </SvgText>
              </G>
            );
          })}
          <Circle cx={r} cy={r} r={r * 0.18} fill={cores.cartao} />
        </Svg>
      </Animated.View>
    </View>
  );
}

// ---------------- Gráfico de rosca ----------------
export function Rosca({
  dados,
  tamanho = 150,
}: {
  dados: { nome: string; valor: number; cor: string }[];
  tamanho?: number;
}) {
  const total = dados.reduce((soma, d) => soma + d.valor, 0);
  const r = tamanho / 2;
  const espessura = tamanho * 0.2;
  const raioMeio = r - espessura / 2;
  const circunferencia = 2 * Math.PI * raioMeio;

  if (total === 0) {
    return (
      <View style={[s.roscaVazia, { width: tamanho, height: tamanho, borderRadius: r, borderWidth: espessura }]}>
        <Text style={s.roscaVaziaTexto}>vazio</Text>
      </View>
    );
  }

  // Para cada fatia: onde ela começa (soma das fatias anteriores) e o tamanho dela.
  const visiveis = dados.filter((d) => d.valor > 0);
  const fatias = visiveis.map((d, i) => {
    const antes = visiveis.slice(0, i).reduce((soma, x) => soma + x.valor, 0) / total;
    return { ...d, inicio: antes, fracao: d.valor / total };
  });
  return (
    <Svg width={tamanho} height={tamanho}>
      <G rotation={-90} origin={`${r}, ${r}`}>
        {fatias.map((d) => {
          const comprimento = d.fracao * circunferencia;
          return (
            <Circle
              key={d.nome}
              cx={r}
              cy={r}
              r={raioMeio}
              fill="none"
              stroke={d.cor}
              strokeWidth={espessura}
              strokeDasharray={`${comprimento} ${circunferencia - comprimento}`}
              strokeDashoffset={-d.inicio * circunferencia}
            />
          );
        })}
      </G>
    </Svg>
  );
}

const s = StyleSheet.create({
  ponteiro: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: cores.lilasForte,
    marginBottom: -8,
    zIndex: 1,
  },
  roscaVazia: { borderColor: cores.borda, alignItems: 'center', justifyContent: 'center' },
  roscaVaziaTexto: { color: cores.textoSuave, fontSize: 12 },
});
