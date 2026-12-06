// Estrelas (nota de 1 a 5) e botões de escolha usados no registro "Já fiz" e na página do tema.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores } from '../lib/tema';

// Toque numa estrela para dar a nota. Tocar de novo na mesma estrela tira a nota.
export function Estrelas({
  nota,
  onMudar,
  tamanho = 32,
}: {
  nota: number;
  onMudar: (n: number) => void;
  tamanho?: number;
}) {
  return (
    <View style={s.linha} accessibilityRole="adjustable" accessibilityLabel={`Nota: ${nota} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => onMudar(n === nota ? 0 : n)}
          accessibilityRole="button"
          accessibilityLabel={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
          hitSlop={4}
        >
          <Text style={{ fontSize: tamanho, color: n <= nota ? cores.amareloForte : cores.borda }}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Uma fileira de opções em que só uma fica marcada. Ex.: Lendo | Li | Abandonei.
export function Opcoes<T extends string>({
  opcoes,
  valor,
  onMudar,
  corFundo = cores.lilas,
  corBorda = cores.lilasForte,
}: {
  opcoes: { valor: T; rotulo: string }[];
  valor: T | null;
  onMudar: (v: T) => void;
  corFundo?: string;
  corBorda?: string;
}) {
  return (
    <View style={s.opcoes}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            onPress={() => onMudar(o.valor)}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            style={[s.opcao, ativo && { backgroundColor: corFundo, borderColor: corBorda }]}
          >
            <Text style={[s.opcaoTexto, ativo && { fontWeight: '700' }]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 6 },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    alignItems: 'center',
  },
  opcaoTexto: { fontSize: 14, color: cores.texto },
});
