// Tela 4: Nova anotação. Uma reflexão ou uma citação, com data automática.
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { cores } from '../../lib/tema';
import type { Anotacao } from '../../lib/types';
import { voltar } from '../../lib/navegacao';

export default function NovaAnotacao() {
  const { livroId } = useLocalSearchParams<{ livroId: string }>();
  const { livros, adicionarAnotacao } = useDados();
  const livro = livros.find((l) => l.id === livroId);

  const [tipo, setTipo] = useState<Anotacao['tipo']>('reflexao');
  const [texto, setTexto] = useState('');
  const [pagina, setPagina] = useState(livro?.paginaAtual ? String(livro.paginaAtual) : '');

  function salvar() {
    if (!livro || !texto.trim()) return;
    const numero = parseInt(pagina, 10);
    adicionarAnotacao({
      livroId: livro.id,
      tipo,
      texto: texto.trim(),
      pagina: Number.isNaN(numero) ? undefined : numero,
    });
    voltar(`/livro/${livro.id}`);
  }

  if (!livro) {
    return (
      <View style={s.tela}>
        <Text style={s.rotulo}>Não achei esse livro.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Text style={s.livro}>{livro.titulo}</Text>

      <View style={s.tipos}>
        {(
          [
            ['reflexao', '💭 Reflexão'],
            ['citacao', '❝ Citação'],
          ] as const
        ).map(([valor, nome]) => {
          const ativo = tipo === valor;
          return (
            <Pressable
              key={valor}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              onPress={() => setTipo(valor)}
              style={[s.tipo, ativo && { backgroundColor: cores.rosa, borderColor: cores.rosaForte }]}
            >
              <Text style={[s.tipoTexto, ativo && { fontWeight: '700' }]}>{nome}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={s.rotulo}>
        {tipo === 'reflexao' ? 'O que você pensou ou sentiu lendo?' : 'Copie a frase que te marcou'}
      </Text>
      <TextInput
        style={[s.campo, s.campoGrande]}
        multiline
        value={texto}
        onChangeText={setTexto}
        placeholder={
          tipo === 'reflexao'
            ? 'Ex.: Achei a protagonista muito parecida comigo quando…'
            : 'Ex.: “Tudo no mundo começou com um sim.”'
        }
        placeholderTextColor={cores.textoSuave}
        autoFocus
      />

      <Text style={s.rotulo}>Página (opcional)</Text>
      <TextInput
        style={s.campo}
        keyboardType="number-pad"
        value={pagina}
        onChangeText={setPagina}
        placeholder="Ex.: 42"
        placeholderTextColor={cores.textoSuave}
      />

      <Botao texto="Salvar anotação" onPress={salvar} desativado={!texto.trim()} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  livro: { fontSize: 18, fontWeight: '700', color: cores.texto },
  tipos: { flexDirection: 'row', gap: 8 },
  tipo: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    backgroundColor: cores.cartao,
  },
  tipoTexto: { color: cores.texto, fontSize: 15 },
  rotulo: { fontSize: 15, color: cores.textoSuave, marginTop: 4 },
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
  campoGrande: { minHeight: 140, textAlignVertical: 'top' },
});
