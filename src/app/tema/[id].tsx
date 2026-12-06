// Página de um tema: andamento, progresso e as descobertas e reflexões dele.
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BarraProgresso, Botao, Cartao, Titulo } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { formatarData } from '../../lib/datas';
import { hobby, NOMES_TIPO } from '../../lib/hobbies';
import { cores } from '../../lib/tema';
import { NOMES_STATUS_TEMA, Registro, StatusTema } from '../../lib/types';

export default function PaginaDoTema() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    temas,
    registros,
    carregado,
    mudarStatusTema,
    atualizarProgressoTema,
    removerTema,
    adicionarRegistro,
    removerRegistro,
  } = useDados();
  const tema = temas.find((t) => t.id === id);
  const [tipo, setTipo] = useState<Registro['tipo']>('descoberta');
  const [texto, setTexto] = useState('');
  const [confirmar, setConfirmar] = useState(false);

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
  const detalhes = h.campos
    .map((campo) => ({ campo, valor: tema.detalhes?.[campo.chave] ?? '' }))
    .filter((d) => d.valor);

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
          <Text style={s.feitoEm}>✓ Feito em {formatarData(tema.concluidoEm)}</Text>
        ) : null}
      </View>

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

      <View style={s.status}>
        {(['quero', 'explorando', 'explorado'] as StatusTema[]).map((st) => {
          const ativo = tema.status === st;
          return (
            <Pressable
              key={st}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              onPress={() => mudarStatusTema(tema.id, st)}
              style={[s.pilula, ativo && { backgroundColor: h.corForte, borderColor: h.corForte }]}
            >
              <Text style={[s.pilulaTexto, ativo && { color: '#FFFFFF', fontWeight: '700' }]} numberOfLines={1}>
                {NOMES_STATUS_TEMA[st]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Cartao>
        <Titulo>Progresso: {tema.progresso}%</Titulo>
        <BarraProgresso valor={tema.progresso / 100} cor={h.corForte} />
        <View style={s.passos}>
          {[25, 50, 75, 100].map((p) => (
            <Pressable
              key={p}
              onPress={() => atualizarProgressoTema(tema.id, p)}
              accessibilityRole="button"
              style={[s.passo, tema.progresso >= p && { backgroundColor: h.cor, borderColor: h.corForte }]}
            >
              <Text style={s.passoTexto}>{p === 100 ? 'Terminei!' : `${p}%`}</Text>
            </Pressable>
          ))}
        </View>
      </Cartao>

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
                <Pressable onPress={() => removerRegistro(r.id)} accessibilityRole="button">
                  <Text style={s.apagar}>Apagar</Text>
                </Pressable>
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
              router.back();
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
  notaRodape: { flexDirection: 'row', justifyContent: 'space-between' },
  apagar: { fontSize: 13, color: cores.rosaForte },
});
