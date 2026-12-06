// Peças visuais reaproveitadas em várias telas.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

import { cores, raio } from '../lib/tema';
import type { Livro } from '../lib/types';

export function Cartao({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[estilos.cartao, style]}>{children}</View>;
}

export function Titulo({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[estilos.titulo, style]}>{children}</Text>;
}

export function Botao({
  texto,
  onPress,
  variante = 'principal',
  desativado,
}: {
  texto: string;
  onPress: () => void;
  variante?: 'principal' | 'secundario' | 'perigo';
  desativado?: boolean;
}) {
  const fundo = variante === 'principal' ? cores.lilasForte : variante === 'perigo' ? cores.rosa : cores.lilas;
  const corTexto =
    variante === 'principal' ? cores.textoNoBotao : variante === 'perigo' ? cores.rosaForte : cores.lilasForte;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={desativado}
      style={({ pressed }) => [
        estilos.botao,
        { backgroundColor: fundo, opacity: desativado ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[estilos.botaoTexto, { color: corTexto }]}>{texto}</Text>
    </Pressable>
  );
}

// "Apagar" que pergunta antes: o primeiro toque mostra "Apagar mesmo? Sim / Não".
export function BotaoApagar({ onApagar, texto = 'Apagar' }: { onApagar: () => void; texto?: string }) {
  const [perguntando, setPerguntando] = useState(false);
  if (!perguntando) {
    return (
      <Pressable onPress={() => setPerguntando(true)} accessibilityRole="button" hitSlop={8}>
        <Text style={estilos.apagar}>{texto}</Text>
      </Pressable>
    );
  }
  return (
    <View style={estilos.pergunta}>
      <Text style={estilos.perguntaTexto}>{texto} mesmo?</Text>
      <Pressable onPress={onApagar} accessibilityRole="button" hitSlop={8}>
        <Text style={[estilos.apagar, { fontWeight: '700' }]}>Sim</Text>
      </Pressable>
      <Pressable onPress={() => setPerguntando(false)} accessibilityRole="button" hitSlop={8}>
        <Text style={estilos.nao}>Não</Text>
      </Pressable>
    </View>
  );
}

export function Capa({ livro, largura = 56 }: { livro: Pick<Livro, 'capaUrl' | 'titulo'>; largura?: number }) {
  const altura = Math.round(largura * 1.5);
  if (livro.capaUrl) {
    return <Image source={{ uri: livro.capaUrl }} style={[estilos.capa, { width: largura, height: altura }]} />;
  }
  return (
    <View style={[estilos.capa, estilos.capaVazia, { width: largura, height: altura }]}>
      <Text style={{ fontSize: largura / 2.5 }}>📖</Text>
    </View>
  );
}

export function BarraProgresso({ valor, cor = cores.lilasForte }: { valor: number; cor?: string }) {
  const pct = Math.max(0, Math.min(1, valor)) * 100;
  return (
    <View style={estilos.barraFundo}>
      <View style={[estilos.barra, { width: `${pct}%`, backgroundColor: cor }]} />
    </View>
  );
}

export function progressoDoLivro(livro: Livro) {
  if (livro.status === 'lido') return 1;
  if (!livro.totalPaginas) return 0;
  return livro.paginaAtual / livro.totalPaginas;
}

export const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  titulo: { fontSize: 18, fontWeight: '700', color: cores.texto, marginBottom: 12 },
  botao: { paddingVertical: 12, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center' },
  botaoTexto: { fontSize: 16, fontWeight: '600' },
  capa: { borderRadius: 6, backgroundColor: cores.lilas },
  capaVazia: { alignItems: 'center', justifyContent: 'center' },
  apagar: { fontSize: 13, color: cores.rosaForte },
  pergunta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  perguntaTexto: { fontSize: 13, color: cores.texto },
  nao: { fontSize: 13, color: cores.lilasForte, fontWeight: '700' },
  barraFundo: { height: 8, borderRadius: 4, backgroundColor: cores.borda, overflow: 'hidden' },
  barra: { height: 8, borderRadius: 4 },
});
