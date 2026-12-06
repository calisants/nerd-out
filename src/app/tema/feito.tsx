// "Já fiz": registrar algo de um hobby (um livro, um app, um prato…) de forma rápida.
// Perguntas: o quê, como está (ex.: Lendo / Li / Abandonei), estrelas, "faria de novo?"
// e 1 ou 2 perguntas próprias do hobby. Data e comentário ficam escondidos até você pedir.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Estrelas, Opcoes } from '../../components/avaliacao';
import { EscolherFoto } from '../../components/foto';
import { Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { enviarFoto, mensagemDeErroDaFoto } from '../../lib/fotos';
import { hobby, HOBBIES, Situacao, TipoSugestao } from '../../lib/hobbies';
import { cores } from '../../lib/tema';

// Tipo que o registro recebe em cada hobby (aparece como etiqueta no tema).
const TIPO_DO_HOBBY: Record<string, TipoSugestao> = {
  ia: 'projeto',
  manuais: 'projeto',
  arte: 'projeto',
  culinaria: 'receita',
  series: 'experiencia',
  musica: 'experiencia',
};

// Exemplo de título para cada hobby.
const EXEMPLO_TITULO: Record<string, string> = {
  leitura: 'Ex.: A hora da estrela',
  series: 'Ex.: Cléo das 5 às 7',
  culinaria: 'Ex.: Pão de fermentação natural',
  mitologia: 'Ex.: O mito de Perséfone',
  historia: 'Ex.: A Revolta da Vacina',
  arte: 'Ex.: Aquarela do pôr do sol',
  musica: 'Ex.: Disco "Clube da Esquina"',
  manuais: 'Ex.: Quadrado de crochê',
  ia: 'Ex.: Nerd Out, meu diário de hobbies',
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
  const { hobbies, registrarFeito, sessao } = useDados();
  const [categoria, setCategoria] = useState(params.hobby ?? hobbies[0] ?? 'leitura');
  const [titulo, setTitulo] = useState('');
  const [situacao, setSituacao] = useState<Situacao>('feito');
  const [nota, setNota] = useState(0);
  const [deNovo, setDeNovo] = useState<'sim' | 'nao' | null>(null);
  const [detalhes, setDetalhes] = useState<Record<string, string>>({});
  const [mais, setMais] = useState(false); // mostra data e comentário
  const [data, setData] = useState(hojeTexto());
  const [comentario, setComentario] = useState('');
  const [foto, setFoto] = useState<string | null>(null); // foto escolhida, ainda no aparelho
  const [enviando, setEnviando] = useState(false);
  const [erroFoto, setErroFoto] = useState<string | null>(null);

  const h = hobby(categoria);
  const dataIso = lerData(data);
  // Mostra primeiro os hobbies que a pessoa escolheu.
  const lista = [...HOBBIES].sort((a, b) => Number(hobbies.includes(b.id)) - Number(hobbies.includes(a.id)));

  async function salvar() {
    if (!titulo.trim() || !dataIso || enviando) return;
    // Guarda só o que foi preenchido, e só os campos deste hobby.
    const guardar: Record<string, string> = {};
    for (const c of h.campos) {
      const v = detalhes[c.chave]?.trim();
      if (v) guardar[c.chave] = v;
    }
    if (nota) guardar.nota = String(nota);
    if (deNovo && situacao !== 'andamento') guardar.deNovo = deNovo;
    // Com foto: primeiro envia a foto; se não der, avisa e não salva (para não perder a foto).
    if (foto && sessao) {
      setEnviando(true);
      setErroFoto(null);
      try {
        guardar.foto = await enviarFoto(sessao.user.id, foto);
      } catch (e) {
        setErroFoto(mensagemDeErroDaFoto(e) + ' Para salvar sem foto, toque em “Tirar foto”.');
        setEnviando(false);
        return;
      }
      setEnviando(false);
    }
    const tema = registrarFeito({
      categoria,
      tipo: TIPO_DO_HOBBY[categoria] ?? 'tema',
      titulo: titulo.trim(),
      descricao: comentario.trim() || undefined,
      detalhes: guardar,
      concluidoEm: dataIso,
      situacao,
    });
    router.replace(`/tema/${tema.id}`);
  }

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <View style={s.opcoes}>
        {lista.map((x) => (
          <Pressable
            key={x.id}
            onPress={() => setCategoria(x.id)}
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

      <Text style={s.rotulo}>O quê?</Text>
      <TextInput
        style={s.campo}
        value={titulo}
        onChangeText={setTitulo}
        placeholder={EXEMPLO_TITULO[categoria] ?? 'Ex.: …'}
        placeholderTextColor={cores.textoSuave}
      />

      <Opcoes
        opcoes={(['andamento', 'feito', 'parei'] as Situacao[]).map((v) => ({ valor: v, rotulo: h.situacoes[v] }))}
        valor={situacao}
        onMudar={setSituacao}
        corFundo={h.cor}
        corBorda={h.corForte}
      />

      <Text style={s.rotulo}>Nota</Text>
      <Estrelas nota={nota} onMudar={setNota} />

      {situacao !== 'andamento' && (
        <>
          <Text style={s.rotulo}>{h.deNovo}</Text>
          <Opcoes
            opcoes={[
              { valor: 'sim' as const, rotulo: '👍 Sim' },
              { valor: 'nao' as const, rotulo: '👎 Não' },
            ]}
            valor={deNovo}
            onMudar={(v) => setDeNovo(deNovo === v ? null : v)}
            corFundo={h.cor}
            corBorda={h.corForte}
          />
        </>
      )}

      {h.campos.map((c) => (
        <View key={c.chave} style={{ gap: 10 }}>
          <Text style={s.rotulo}>{c.rotulo}</Text>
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

      {mais ? (
        <>
          <Text style={s.rotulo}>Quando?</Text>
          <TextInput
            style={[s.campo, !dataIso && { borderColor: cores.rosaForte }]}
            value={data}
            onChangeText={setData}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={cores.textoSuave}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />
          {!dataIso && <Text style={s.erro}>Escreva a data assim: 05/12/2026</Text>}
          <Text style={s.rotulo}>Comentário</Text>
          <TextInput
            style={[s.campo, { minHeight: 80, textAlignVertical: 'top' }]}
            multiline
            value={comentario}
            onChangeText={setComentario}
            placeholder="Ex.: Aprendi a guardar dados na nuvem."
            placeholderTextColor={cores.textoSuave}
          />
        </>
      ) : (
        <Pressable onPress={() => setMais(true)} accessibilityRole="button" style={{ paddingVertical: 6 }}>
          <Text style={s.link}>Data: hoje · + mudar data ou escrever comentário</Text>
        </Pressable>
      )}

      <Text style={s.rotulo}>Foto</Text>
      <EscolherFoto uriLocal={foto} onMudar={setFoto} />
      {erroFoto && <Text style={s.erro}>{erroFoto}</Text>}

      <Text style={s.dica}>Só o “O quê?” é obrigatório.</Text>
      <Botao
        texto={enviando ? 'Enviando foto…' : 'Salvar'}
        desativado={!titulo.trim() || !dataIso || enviando}
        onPress={salvar}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  rotulo: { fontSize: 15, fontWeight: '700', color: cores.texto, marginTop: 8 },
  dica: { fontSize: 13, color: cores.textoSuave, marginTop: 6 },
  erro: { fontSize: 13, color: cores.rosaForte },
  link: { fontSize: 14, color: cores.lilasForte, fontWeight: '600' },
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
