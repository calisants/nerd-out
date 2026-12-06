// "Já fiz": registrar algo que você já fez num hobby (um app que criou, um prato, um filme…).
// Vai direto para "Feitos", com a data e as perguntas próprias do hobby.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby, HOBBIES, NOMES_TIPO, TipoSugestao } from '../../lib/hobbies';
import { cores } from '../../lib/tema';

// Tipo que já vem marcado para cada hobby (dá para trocar).
const TIPO_INICIAL: Record<string, TipoSugestao> = {
  ia: 'projeto',
  manuais: 'projeto',
  arte: 'projeto',
  culinaria: 'receita',
  series: 'experiencia',
};

// Exemplo de título para cada hobby.
const EXEMPLO_TITULO: Record<string, string> = {
  leitura: 'Ex.: Terminei "A hora da estrela"',
  series: 'Ex.: Assisti "Cléo das 5 às 7"',
  culinaria: 'Ex.: Fiz pão de fermentação natural',
  mitologia: 'Ex.: Li sobre o mito de Perséfone',
  historia: 'Ex.: Visitei o Museu Nacional',
  arte: 'Ex.: Pintei uma aquarela do pôr do sol',
  musica: 'Ex.: Ouvi "Clube da Esquina" inteiro',
  manuais: 'Ex.: Terminei meu primeiro quadrado de crochê',
  ia: 'Ex.: Criei o Nerd Out, meu diário de hobbies',
};

function hojeTexto() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

// "05/12/2026" -> data ISO ao meio-dia (evita mudar de dia por causa do fuso). Inválida -> null.
function lerData(texto: string): string | null {
  const m = texto.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(ano, mes - 1, dia, 12);
  if (d.getDate() !== dia || d.getMonth() !== mes - 1) return null;
  return d.toISOString();
}

export default function JaFiz() {
  const params = useLocalSearchParams<{ hobby?: string }>();
  const { hobbies, registrarFeito } = useDados();
  const [categoria, setCategoria] = useState(params.hobby ?? hobbies[0] ?? 'leitura');
  const [tipo, setTipo] = useState<TipoSugestao>(TIPO_INICIAL[categoria] ?? 'tema');
  const [titulo, setTitulo] = useState('');
  const [data, setData] = useState(hojeTexto());
  const [detalhes, setDetalhes] = useState<Record<string, string>>({});
  const [descricao, setDescricao] = useState('');

  const h = hobby(categoria);
  const dataIso = lerData(data);
  // Mostra primeiro os hobbies que a pessoa escolheu.
  const lista = [...HOBBIES].sort((a, b) => Number(hobbies.includes(b.id)) - Number(hobbies.includes(a.id)));

  function escolherHobby(id: string) {
    setCategoria(id);
    setTipo(TIPO_INICIAL[id] ?? 'tema');
  }

  function salvar() {
    if (!titulo.trim() || !dataIso) return;
    // Guarda só os campos deste hobby que foram preenchidos.
    const preenchidos: Record<string, string> = {};
    for (const c of h.campos) {
      const v = detalhes[c.chave]?.trim();
      if (v) preenchidos[c.chave] = v;
    }
    const tema = registrarFeito({
      categoria,
      tipo,
      titulo: titulo.trim(),
      descricao: descricao.trim() || undefined,
      detalhes: preenchidos,
      concluidoEm: dataIso,
    });
    router.replace(`/tema/${tema.id}`);
  }

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Text style={s.intro}>Registre algo que você já fez. Fica guardado em Temas › Feitos.</Text>

      <Text style={s.rotulo}>Hobby</Text>
      <View style={s.opcoes}>
        {lista.map((x) => (
          <Pressable
            key={x.id}
            onPress={() => escolherHobby(x.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: categoria === x.id }}
            style={[s.opcao, categoria === x.id && { backgroundColor: x.cor, borderColor: x.corForte }]}
          >
            <Text style={s.opcaoTexto}>
              {x.emoji} {x.nome}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.rotulo}>O que você fez?</Text>
      <TextInput
        style={s.campo}
        value={titulo}
        onChangeText={setTitulo}
        placeholder={EXEMPLO_TITULO[categoria] ?? 'Ex.: …'}
        placeholderTextColor={cores.textoSuave}
      />

      <Text style={s.rotulo}>Quando?</Text>
      <TextInput
        style={[s.campo, data && !dataIso && { borderColor: cores.rosaForte }]}
        value={data}
        onChangeText={setData}
        placeholder="DD/MM/AAAA"
        placeholderTextColor={cores.textoSuave}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />
      {!dataIso && <Text style={s.erro}>Escreva a data assim: 05/12/2026</Text>}

      {h.campos.map((c) => (
        <View key={c.chave} style={{ gap: 10 }}>
          <Text style={s.rotulo}>
            {c.rotulo} <Text style={s.opcional}>(opcional)</Text>
          </Text>
          <TextInput
            style={s.campo}
            value={detalhes[c.chave] ?? ''}
            onChangeText={(v) => setDetalhes((d) => ({ ...d, [c.chave]: v }))}
            placeholder={c.exemplo}
            placeholderTextColor={cores.textoSuave}
            autoCapitalize={c.link ? 'none' : 'sentences'}
            keyboardType={c.link ? 'url' : 'default'}
          />
        </View>
      ))}

      <Text style={s.rotulo}>
        Como foi? O que aprendeu? <Text style={s.opcional}>(opcional)</Text>
      </Text>
      <TextInput
        style={[s.campo, { minHeight: 90, textAlignVertical: 'top' }]}
        multiline
        value={descricao}
        onChangeText={setDescricao}
        placeholder={
          categoria === 'ia'
            ? 'Ex.: Aprendi a guardar dados na nuvem com o Supabase e a publicar um site no GitHub Pages.'
            : 'Ex.: Foi mais fácil do que eu imaginava. Da próxima vez quero…'
        }
        placeholderTextColor={cores.textoSuave}
      />

      <Text style={s.rotulo}>Tipo</Text>
      <View style={s.opcoes}>
        {(Object.keys(NOMES_TIPO) as TipoSugestao[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTipo(t)}
            accessibilityRole="button"
            accessibilityState={{ selected: tipo === t }}
            style={[s.opcao, tipo === t && { backgroundColor: h.cor, borderColor: h.corForte }]}
          >
            <Text style={s.opcaoTexto}>{NOMES_TIPO[t]}</Text>
          </Pressable>
        ))}
      </View>

      <Botao texto="Salvar em Feitos" desativado={!titulo.trim() || !dataIso} onPress={salvar} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  intro: { fontSize: 15, color: cores.textoSuave, lineHeight: 21 },
  rotulo: { fontSize: 15, fontWeight: '700', color: cores.texto, marginTop: 6 },
  opcional: { fontSize: 13, fontWeight: '400', color: cores.textoSuave },
  erro: { fontSize: 13, color: cores.rosaForte },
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
