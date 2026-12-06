// Criar um tema próprio, que não está nas sugestões.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { HOBBIES, NOMES_TIPO, TipoSugestao } from '../../lib/hobbies';
import { cores } from '../../lib/tema';

export default function NovoTema() {
  const { hobbies, adicionarTema } = useDados();
  const [categoria, setCategoria] = useState(hobbies[0] ?? 'leitura');
  const [tipo, setTipo] = useState<TipoSugestao>('tema');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Text style={s.rotulo}>Hobby</Text>
      <View style={s.opcoes}>
        {HOBBIES.map((h) => (
          <Pressable
            key={h.id}
            onPress={() => setCategoria(h.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: categoria === h.id }}
            style={[s.opcao, categoria === h.id && { backgroundColor: h.cor, borderColor: h.corForte }]}
          >
            <Text style={s.opcaoTexto}>
              {h.emoji} {h.nome}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.rotulo}>Tipo</Text>
      <View style={s.opcoes}>
        {(Object.keys(NOMES_TIPO) as TipoSugestao[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTipo(t)}
            accessibilityRole="button"
            accessibilityState={{ selected: tipo === t }}
            style={[s.opcao, tipo === t && { backgroundColor: cores.lilas, borderColor: cores.lilasForte }]}
          >
            <Text style={s.opcaoTexto}>{NOMES_TIPO[t]}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.rotulo}>Título</Text>
      <TextInput
        style={s.campo}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Ex.: A história do tarô"
        placeholderTextColor={cores.textoSuave}
      />

      <Text style={s.rotulo}>Detalhes (opcional)</Text>
      <TextInput
        style={[s.campo, { minHeight: 90, textAlignVertical: 'top' }]}
        multiline
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Ex.: Quero entender de onde vieram as cartas e como eram usadas."
        placeholderTextColor={cores.textoSuave}
      />

      <Botao
        texto="Salvar tema"
        desativado={!titulo.trim()}
        onPress={() => {
          const tema = adicionarTema({
            categoria,
            tipo,
            titulo: titulo.trim(),
            descricao: descricao.trim() || undefined,
          });
          router.replace(`/tema/${tema.id}`);
        }}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center' },
  rotulo: { fontSize: 15, fontWeight: '700', color: cores.texto, marginTop: 6 },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  opcaoTexto: { fontSize: 14, color: cores.texto },
  campo: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: cores.texto,
  },
});
