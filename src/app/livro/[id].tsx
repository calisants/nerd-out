// Tela 3: Página do livro. Capa, progresso, mudar status e as anotações do livro.
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BarraProgresso, Botao, Capa, Cartao, progressoDoLivro, Titulo } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { formatarData } from '../../lib/datas';
import { cores } from '../../lib/tema';
import { NOMES_STATUS, StatusLivro } from '../../lib/types';
import { voltar } from '../../lib/navegacao';

export default function PaginaDoLivro() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { livros, anotacoes, carregado, mudarStatus, atualizarPagina, removerLivro, removerAnotacao } = useDados();
  const livro = livros.find((l) => l.id === id);
  const [pagina, setPagina] = useState('');
  const [confirmarRemocao, setConfirmarRemocao] = useState(false);

  if (!carregado) return null;
  if (!livro) {
    return (
      <View style={s.tela}>
        <Text style={s.suave}>Esse livro não está mais na sua estante.</Text>
        <Botao texto="Ir para a estante" onPress={() => router.replace('/estante')} />
      </View>
    );
  }

  const notas = anotacoes.filter((a) => a.livroId === livro.id);

  function salvarPagina() {
    const numero = parseInt(pagina, 10);
    if (!Number.isNaN(numero) && livro) atualizarPagina(livro.id, numero);
    setPagina('');
  }

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Stack.Screen options={{ title: livro.titulo }} />

      <View style={s.topo}>
        <Capa livro={livro} largura={100} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={s.titulo}>{livro.titulo}</Text>
          <Text style={s.suave}>{livro.autor}</Text>
          {livro.genero ? <Text style={s.suave}>{livro.genero}</Text> : null}
        </View>
      </View>

      <View style={s.status}>
        {(['quero-ler', 'lendo', 'lido'] as StatusLivro[]).map((st) => {
          const ativo = livro.status === st;
          return (
            <Pressable
              key={st}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              onPress={() => mudarStatus(livro.id, st)}
              style={[s.pilula, ativo && { backgroundColor: cores.lilasForte, borderColor: cores.lilasForte }]}
            >
              <Text style={[s.pilulaTexto, ativo && { color: '#FFFFFF', fontWeight: '700' }]}>{NOMES_STATUS[st]}</Text>
            </Pressable>
          );
        })}
      </View>

      <Cartao>
        <Titulo>Progresso</Titulo>
        <BarraProgresso valor={progressoDoLivro(livro)} />
        <Text style={[s.suave, { marginTop: 8 }]}>
          {livro.totalPaginas
            ? `Página ${livro.paginaAtual} de ${livro.totalPaginas} (${Math.round(progressoDoLivro(livro) * 100)}%)`
            : `Página ${livro.paginaAtual}`}
        </Text>
        <View style={s.linhaPagina}>
          <TextInput
            style={s.campo}
            placeholder="Em que página você está?"
            placeholderTextColor={cores.textoSuave}
            keyboardType="number-pad"
            value={pagina}
            onChangeText={setPagina}
            onSubmitEditing={salvarPagina}
          />
          <Botao texto="Salvar" onPress={salvarPagina} desativado={!pagina.trim()} />
        </View>
      </Cartao>

      <Cartao>
        <Titulo>Anotações</Titulo>
        {notas.length === 0 && <Text style={[s.suave, { marginBottom: 8 }]}>Nenhuma anotação ainda.</Text>}
        {notas.map((a) => (
          <View key={a.id} style={s.nota}>
            <Text style={s.notaTipo}>{a.tipo === 'citacao' ? 'Citação' : 'Reflexão'}</Text>
            <Text style={s.notaTexto}>{a.tipo === 'citacao' ? `“${a.texto}”` : a.texto}</Text>
            <View style={s.notaRodape}>
              <Text style={s.suavePequeno}>
                {formatarData(a.criadoEm)}
                {a.pagina ? ` · pág. ${a.pagina}` : ''}
              </Text>
              <Pressable onPress={() => removerAnotacao(a.id)} accessibilityRole="button">
                <Text style={s.apagar}>Apagar</Text>
              </Pressable>
            </View>
          </View>
        ))}
        <Botao texto="+ Nova anotação" onPress={() => router.push(`/livro/anotacao?livroId=${livro.id}`)} />
      </Cartao>

      {confirmarRemocao ? (
        <View style={{ gap: 8 }}>
          <Text style={s.suave}>Tem certeza? O livro e as anotações dele serão apagados.</Text>
          <Botao
            texto="Sim, remover"
            variante="perigo"
            onPress={() => {
              removerLivro(livro.id);
              voltar('/estante');
            }}
          />
          <Botao texto="Cancelar" variante="secundario" onPress={() => setConfirmarRemocao(false)} />
        </View>
      ) : (
        <Botao texto="Remover da estante" variante="perigo" onPress={() => setConfirmarRemocao(true)} />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  topo: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto },
  suave: { fontSize: 15, color: cores.textoSuave },
  suavePequeno: { fontSize: 13, color: cores.textoSuave },
  status: { flexDirection: 'row', gap: 8 },
  pilula: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    backgroundColor: cores.cartao,
  },
  pilulaTexto: { color: cores.texto },
  linhaPagina: { flexDirection: 'row', gap: 8, marginTop: 12, alignItems: 'center' },
  campo: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: cores.texto,
  },
  nota: { borderLeftWidth: 3, borderLeftColor: cores.rosaForte, paddingLeft: 10, marginBottom: 14, gap: 4 },
  notaTipo: { fontSize: 12, fontWeight: '700', color: cores.rosaForte, textTransform: 'uppercase' },
  notaTexto: { fontSize: 15, color: cores.texto, lineHeight: 21 },
  notaRodape: { flexDirection: 'row', justifyContent: 'space-between' },
  apagar: { fontSize: 13, color: cores.rosaForte },
});
