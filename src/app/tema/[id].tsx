// Página de um tema: como está (ex.: Lendo / Li / Abandonei), nota, "faria de novo?", e descobertas e reflexões.
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Estrelas, Opcoes } from '../../components/avaliacao';
import { Foto } from '../../components/foto';
import { BarraProgresso, Botao, BotaoApagar, Cartao, Titulo } from '../../components/ui';
import { deNovoDe, notaDe, situacaoDe } from '../../lib/avaliacao';
import { useDados } from '../../lib/dados';
import { apagarFoto, enviarFoto, escolherFoto, mensagemDeErroDaFoto } from '../../lib/fotos';
import { formatarData } from '../../lib/datas';
import { hobby, NOMES_TIPO, Situacao } from '../../lib/hobbies';
import { cores } from '../../lib/tema';
import { Registro } from '../../lib/types';
import { voltar } from '../../lib/navegacao';

// Campos de versões antigas do registro, para continuar aparecendo se já foram preenchidos.
const ROTULOS_ANTIGOS: Record<string, string> = {
  repositorio: 'Link do código',
  paraQuem: 'Para quem cozinhei',
  tempo: 'Quanto tempo levou',
  link: 'Link',
  fonte: 'Onde aprendi',
};
const CHAVES_ESPECIAIS = ['nota', 'deNovo', 'situacao', 'foto', 'origem'];

export default function PaginaDoTema() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    temas,
    registros,
    carregado,
    mudarSituacaoTema,
    mudarDetalhesTema,
    atualizarProgressoTema,
    removerTema,
    adicionarRegistro,
    removerRegistro,
    sessao,
  } = useDados();
  const tema = temas.find((t) => t.id === id);
  const [tipo, setTipo] = useState<Registro['tipo']>('descoberta');
  const [texto, setTexto] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState<string | null>(null);

  if (!carregado) return null;
  if (!tema) {
    return (
      <View style={s.tela}>
        <Text style={s.suave}>Esse tema não existe mais.</Text>
        <Botao texto="Ir para Meus temas" onPress={() => router.replace('/temas')} />
      </View>
    );
  }

  const h = hobby(tema.categoria);
  const notas = registros.filter((r) => r.temaId === tema.id);
  // Campos extras preenchidos em "Já fiz" (ex.: link do app, ferramentas usadas).
  const conhecidas = new Set([...h.campos.map((c) => c.chave), ...CHAVES_ESPECIAIS]);
  const detalhes = [
    ...h.campos.map((campo) => ({ campo, valor: tema.detalhes?.[campo.chave] ?? '' })),
    ...Object.entries(tema.detalhes ?? {})
      .filter(([chave]) => !conhecidas.has(chave))
      .map(([chave, valor]) => ({
        campo: { chave, rotulo: ROTULOS_ANTIGOS[chave] ?? chave, exemplo: '', link: /^https?:\/\//i.test(valor) },
        valor,
      })),
  ].filter((d) => d.valor);
  const situacao = situacaoDe(tema);
  const nota = notaDe(tema);
  const deNovo = deNovoDe(tema);

  // Escolhe uma foto, envia para a nuvem e guarda no tema (apaga a antiga, se tinha).
  async function trocarFoto() {
    if (!tema || !sessao) return;
    setErroFoto(null);
    try {
      const uri = await escolherFoto();
      if (!uri) return;
      setEnviandoFoto(true);
      const caminho = await enviarFoto(sessao.user.id, uri);
      const antiga = tema.detalhes?.foto;
      mudarDetalhesTema(tema.id, { foto: caminho });
      if (antiga) apagarFoto(antiga).catch(() => {});
    } catch (e) {
      setErroFoto(mensagemDeErroDaFoto(e));
    } finally {
      setEnviandoFoto(false);
    }
  }

  function removerFoto() {
    const antiga = tema?.detalhes?.foto;
    if (!tema || !antiga) return;
    mudarDetalhesTema(tema.id, { foto: undefined });
    apagarFoto(antiga).catch(() => {});
  }

  function salvarRegistro() {
    if (!tema || !texto.trim()) return;
    adicionarRegistro({ temaId: tema.id, categoria: tema.categoria, tipo, texto: texto.trim() });
    setTexto('');
  }

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: h.nome }} />

      <View style={[s.topo, { backgroundColor: h.cor }]}>
        <Text style={[s.etiqueta, { color: h.corForte }]}>
          {h.emoji} {h.nome} · {NOMES_TIPO[tema.tipo]}
        </Text>
        <Text style={s.titulo}>{tema.titulo}</Text>
        {tema.descricao ? <Text style={s.descricao}>{tema.descricao}</Text> : null}
        {tema.status === 'explorado' && tema.concluidoEm ? (
          <Text style={s.feitoEm}>
            {situacao === 'parei' ? '✕' : '✓'} {h.situacoes[situacao === 'parei' ? 'parei' : 'feito']} em{' '}
            {formatarData(tema.concluidoEm)}
          </Text>
        ) : null}
      </View>

      {tema.detalhes?.foto ? <Foto caminho={tema.detalhes.foto} /> : null}
      <View style={s.fotoBotoes}>
        <Pressable onPress={trocarFoto} accessibilityRole="button" style={s.fotoBotao} disabled={enviandoFoto}>
          <Text style={[s.fotoBotaoTexto, { color: h.corForte }]}>
            {enviandoFoto ? 'Enviando foto…' : tema.detalhes?.foto ? 'Trocar foto' : '📷 Adicionar foto'}
          </Text>
        </Pressable>
        {tema.detalhes?.foto && !enviandoFoto ? <BotaoApagar onApagar={removerFoto} /> : null}
      </View>
      {erroFoto && <Text style={s.erroFoto}>{erroFoto}</Text>}

      {detalhes.length > 0 && (
        <Cartao>
          {detalhes.map(({ campo, valor }) => (
            <View key={campo.chave} style={s.detalhe}>
              <Text style={s.detalheRotulo}>{campo.rotulo}</Text>
              {campo.link && /^https?:\/\//i.test(valor) ? (
                <Text
                  style={[s.detalheValor, { color: h.corForte, textDecorationLine: 'underline' }]}
                  accessibilityRole="link"
                  onPress={() => Linking.openURL(valor)}
                >
                  {valor}
                </Text>
              ) : (
                <Text style={s.detalheValor}>{valor}</Text>
              )}
            </View>
          ))}
        </Cartao>
      )}

      <Opcoes
        opcoes={(['quero', 'andamento', 'feito', 'parei'] as ('quero' | Situacao)[]).map((v) => ({
          valor: v,
          rotulo: v === 'quero' ? 'Quero' : h.situacoes[v],
        }))}
        valor={situacao}
        onMudar={(v) => mudarSituacaoTema(tema.id, v)}
        corFundo={h.cor}
        corBorda={h.corForte}
      />

      {situacao !== 'quero' && (
        <Cartao>
          <Titulo>Nota</Titulo>
          <Estrelas nota={nota} onMudar={(n) => mudarDetalhesTema(tema.id, { nota: n ? String(n) : undefined })} />
          {situacao !== 'andamento' && (
            <View style={{ gap: 10, marginTop: 14 }}>
              <Text style={s.pergunta}>{h.deNovo}</Text>
              <Opcoes
                opcoes={[
                  { valor: 'sim' as const, rotulo: '👍 Sim' },
                  { valor: 'nao' as const, rotulo: '👎 Não' },
                ]}
                valor={deNovo === null ? null : deNovo ? 'sim' : 'nao'}
                onMudar={(v) =>
                  mudarDetalhesTema(tema.id, {
                    deNovo: (deNovo ? 'sim' : 'nao') === v && deNovo !== null ? undefined : v,
                  })
                }
                corFundo={h.cor}
                corBorda={h.corForte}
              />
            </View>
          )}
        </Cartao>
      )}

      {situacao === 'andamento' && (
        <Cartao>
          <Titulo>Progresso: {tema.progresso}%</Titulo>
          <BarraProgresso valor={tema.progresso / 100} cor={h.corForte} />
          <View style={s.passos}>
            {[25, 50, 75].map((p) => (
              <Pressable
                key={p}
                onPress={() => atualizarProgressoTema(tema.id, p)}
                accessibilityRole="button"
                style={[s.passo, tema.progresso >= p && { backgroundColor: h.cor, borderColor: h.corForte }]}
              >
                <Text style={s.passoTexto}>{p}%</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => mudarSituacaoTema(tema.id, 'feito')} accessibilityRole="button" style={s.passo}>
              <Text style={s.passoTexto}>{h.situacoes.feito}!</Text>
            </Pressable>
          </View>
        </Cartao>
      )}

      <Cartao>
        <Titulo>Descobertas e reflexões</Titulo>
        <View style={s.tipos}>
          {(
            [
              ['descoberta', '💡 Descoberta'],
              ['reflexao', '💭 Reflexão'],
            ] as const
          ).map(([valor, nome]) => (
            <Pressable
              key={valor}
              onPress={() => setTipo(valor)}
              accessibilityRole="button"
              accessibilityState={{ selected: tipo === valor }}
              style={[s.tipo, tipo === valor && { backgroundColor: h.cor, borderColor: h.corForte }]}
            >
              <Text style={[s.tipoTexto, tipo === valor && { fontWeight: '700' }]}>{nome}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={s.campo}
          multiline
          value={texto}
          onChangeText={setTexto}
          placeholder={
            tipo === 'descoberta'
              ? 'O que você aprendeu? Ex.: Pã era o deus dos pastores, e o susto que ele dava virou a palavra "pânico".'
              : 'O que você pensou ou sentiu explorando esse tema?'
          }
          placeholderTextColor={cores.textoSuave}
        />
        <Botao texto="Salvar" onPress={salvarRegistro} desativado={!texto.trim()} />

        <View style={{ marginTop: 14 }}>
          {notas.length === 0 && <Text style={s.suave}>Nenhum registro ainda.</Text>}
          {notas.map((r) => (
            <View key={r.id} style={[s.nota, { borderLeftColor: h.corForte }]}>
              <Text style={[s.etiqueta, { color: h.corForte }]}>
                {r.tipo === 'descoberta' ? 'Descoberta' : 'Reflexão'}
              </Text>
              <Text style={s.notaTexto}>{r.texto}</Text>
              <View style={s.notaRodape}>
                <Text style={s.suavePequeno}>{formatarData(r.criadoEm)}</Text>
                <BotaoApagar onApagar={() => removerRegistro(r.id)} />
              </View>
            </View>
          ))}
        </View>
      </Cartao>

      {confirmar ? (
        <View style={{ gap: 8 }}>
          <Text style={s.suave}>Tem certeza? O tema e os registros dele serão apagados.</Text>
          <Botao
            texto="Sim, remover"
            variante="perigo"
            onPress={() => {
              removerTema(tema.id);
              voltar('/temas');
            }}
          />
          <Botao texto="Cancelar" variante="secundario" onPress={() => setConfirmar(false)} />
        </View>
      ) : (
        <Botao texto="Remover tema" variante="perigo" onPress={() => setConfirmar(true)} />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  topo: { borderRadius: 16, padding: 16, gap: 6 },
  etiqueta: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto },
  descricao: { fontSize: 15, color: cores.texto, lineHeight: 21 },
  pergunta: { fontSize: 15, fontWeight: '700', color: cores.texto },
  feitoEm: { fontSize: 14, fontWeight: '700', color: cores.verdeForte },
  detalhe: { gap: 2, marginBottom: 10 },
  detalheRotulo: { fontSize: 12, fontWeight: '700', color: cores.textoSuave, textTransform: 'uppercase' },
  detalheValor: { fontSize: 15, color: cores.texto },
  suave: { fontSize: 15, color: cores.textoSuave },
  suavePequeno: { fontSize: 13, color: cores.textoSuave },
  status: { flexDirection: 'row', gap: 6 },
  pilula: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    backgroundColor: cores.cartao,
  },
  pilulaTexto: { color: cores.texto, fontSize: 13 },
  passos: { flexDirection: 'row', gap: 8, marginTop: 12 },
  fotoBotoes: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: -6 },
  fotoBotao: { paddingVertical: 6 },
  fotoBotaoTexto: { fontSize: 15, fontWeight: '600' },
  erroFoto: { fontSize: 13, color: cores.rosaForte },
  passo: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
  },
  passoTexto: { fontSize: 14, color: cores.texto, fontWeight: '600' },
  tipos: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  tipo: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
  },
  tipoTexto: { color: cores.texto, fontSize: 14 },
  campo: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: cores.texto,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  nota: { borderLeftWidth: 3, paddingLeft: 10, marginBottom: 14, gap: 4 },
  notaTexto: { fontSize: 15, color: cores.texto, lineHeight: 21 },
  notaRodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
