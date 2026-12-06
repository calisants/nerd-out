// Adicionar livro: digita o título, o app busca capa e autor no Google Books.
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao, Capa } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { buscarLivros, ResultadoBusca } from '../../lib/google-books';
import { cores, raio } from '../../lib/tema';
import { NOMES_STATUS, StatusLivro } from '../../lib/types';

export default function NovoLivro() {
  const { adicionarLivro } = useDados();
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscou, setBuscou] = useState(false);
  const [escolhido, setEscolhido] = useState<ResultadoBusca | null>(null);
  const [manual, setManual] = useState(false);
  const [mTitulo, setMTitulo] = useState('');
  const [mAutor, setMAutor] = useState('');
  const [mPaginas, setMPaginas] = useState('');

  async function buscar() {
    setCarregando(true);
    setErro(null);
    try {
      setResultados(await buscarLivros(termo));
      setBuscou(true);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  function salvar(status: StatusLivro) {
    if (!escolhido) return;
    const livro = adicionarLivro({ ...escolhido, status });
    router.replace(`/livro/${livro.id}`);
  }

  // Passo 2: já escolheu o livro, falta dizer em qual parte da estante ele entra.
  if (escolhido) {
    return (
      <View style={s.tela}>
        <View style={s.escolhido}>
          <Capa livro={escolhido} largura={90} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.titulo}>{escolhido.titulo}</Text>
            <Text style={s.autor}>{escolhido.autor}</Text>
            {escolhido.totalPaginas ? <Text style={s.autor}>{escolhido.totalPaginas} páginas</Text> : null}
          </View>
        </View>
        <Text style={s.pergunta}>Onde ele entra na sua estante?</Text>
        {(['quero-ler', 'lendo', 'lido'] as StatusLivro[]).map((st) => (
          <Botao key={st} texto={NOMES_STATUS[st]} variante="secundario" onPress={() => salvar(st)} />
        ))}
        <Botao texto="Escolher outro livro" variante="perigo" onPress={() => setEscolhido(null)} />
      </View>
    );
  }

  // Caminho alternativo: digitar os dados do livro à mão.
  if (manual) {
    return (
      <View style={s.tela}>
        <TextInput
          style={[s.campo, { flex: 0 }]}
          placeholder="Título"
          placeholderTextColor={cores.textoSuave}
          value={mTitulo}
          onChangeText={setMTitulo}
          autoFocus
        />
        <TextInput
          style={[s.campo, { flex: 0 }]}
          placeholder="Autor"
          placeholderTextColor={cores.textoSuave}
          value={mAutor}
          onChangeText={setMAutor}
        />
        <TextInput
          style={[s.campo, { flex: 0 }]}
          placeholder="Número de páginas (opcional)"
          placeholderTextColor={cores.textoSuave}
          keyboardType="number-pad"
          value={mPaginas}
          onChangeText={setMPaginas}
        />
        <Botao
          texto="Continuar"
          desativado={!mTitulo.trim()}
          onPress={() => {
            const paginas = parseInt(mPaginas, 10);
            setEscolhido({
              titulo: mTitulo.trim(),
              autor: mAutor.trim() || 'Autor desconhecido',
              totalPaginas: Number.isNaN(paginas) ? undefined : paginas,
            });
            setManual(false);
          }}
        />
        <Botao texto="Voltar para a busca" variante="secundario" onPress={() => setManual(false)} />
      </View>
    );
  }

  // Passo 1: buscar.
  return (
    <View style={s.tela}>
      <View style={s.linhaBusca}>
        <TextInput
          style={s.campo}
          placeholder="Título ou autor do livro"
          placeholderTextColor={cores.textoSuave}
          value={termo}
          onChangeText={setTermo}
          onSubmitEditing={buscar}
          returnKeyType="search"
          autoFocus
        />
        <Botao texto="Buscar" onPress={buscar} desativado={!termo.trim() || carregando} />
      </View>

      {carregando && <ActivityIndicator color={cores.lilasForte} />}
      {erro && <Text style={s.erro}>{erro}</Text>}
      {buscou && !carregando && resultados.length === 0 && (
        <Text style={s.autor}>Não encontrei nada. Tente escrever de outro jeito.</Text>
      )}

      <FlatList
        data={resultados}
        keyExtractor={(r, i) => `${r.titulo}-${i}`}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <Pressable style={s.resultado} onPress={() => setEscolhido(item)}>
            <Capa livro={item} largura={44} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.titulo} numberOfLines={2}>
                {item.titulo}
              </Text>
              <Text style={s.autor} numberOfLines={1}>
                {item.autor}
              </Text>
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <Pressable onPress={() => setManual(true)} accessibilityRole="button" style={{ paddingVertical: 12 }}>
            <Text style={s.link}>Não achou? Adicionar à mão</Text>
          </Pressable>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  linhaBusca: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  campo: {
    flex: 1,
    minWidth: 0,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  erro: { color: cores.rosaForte },
  resultado: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 10,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  escolhido: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 8 },
  titulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  autor: { fontSize: 14, color: cores.textoSuave },
  link: { color: cores.lilasForte, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  pergunta: { fontSize: 17, fontWeight: '700', color: cores.texto, marginTop: 8 },
});
