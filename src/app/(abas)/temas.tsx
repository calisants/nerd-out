// Tela Meus temas: tudo que você salvou, está explorando ou já fez, separado por andamento e por hobby.
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby, HOBBIES, NOMES_TIPO } from '../../lib/hobbies';
import { estrelas, notaDe, situacaoDe } from '../../lib/avaliacao';
import { formatarData } from '../../lib/datas';
import { cores, raio } from '../../lib/tema';
import { NOMES_STATUS_TEMA, StatusTema } from '../../lib/types';

const ABAS: StatusTema[] = ['quero', 'explorando', 'explorado'];
const NOME_CURTO: Record<StatusTema, string> = { quero: 'Quero', explorando: 'Explorando', explorado: 'Feitos' };
const COR_ABA: Record<StatusTema, string> = { quero: cores.amarelo, explorando: cores.rosa, explorado: cores.verde };

export default function MeusTemas() {
  const { temas, hobbies } = useDados();
  const [aba, setAba] = useState<StatusTema>(() =>
    temas.some((t) => t.status === 'explorando') ? 'explorando' : 'quero',
  );
  const [filtro, setFiltro] = useState<string | null>(null); // id do hobby, ou null = todos
  const doHobby = filtro ? temas.filter((t) => t.categoria === filtro) : temas;
  const lista = doHobby.filter((t) => t.status === aba);
  // Em "Feitos", o mais recente primeiro, pela data em que foi feito.
  if (aba === 'explorado') {
    lista.sort((a, b) => (b.concluidoEm ?? b.criadoEm).localeCompare(a.concluidoEm ?? a.criadoEm));
  }
  // Filtros: os hobbies escolhidos + qualquer outro que já tenha algo salvo.
  const hobbiesFiltro = HOBBIES.filter((h) => hobbies.includes(h.id) || temas.some((t) => t.categoria === h.id));

  return (
    <View style={s.tela}>
      {hobbiesFiltro.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filtros}
          style={{ flexGrow: 0 }}
        >
          {[null, ...hobbiesFiltro.map((h) => h.id)].map((id) => {
            const ativo = filtro === id;
            const h = id ? hobby(id) : null;
            return (
              <Pressable
                key={id ?? 'todos'}
                onPress={() => setFiltro(id)}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={[
                  s.filtro,
                  ativo && { backgroundColor: h?.cor ?? cores.lilas, borderColor: h?.corForte ?? cores.lilasForte },
                ]}
              >
                <Text style={[s.filtroTexto, ativo && { fontWeight: '700' }]}>
                  {h ? `${h.emoji} ${h.nome}` : 'Todos'}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <View style={s.abas}>
        {ABAS.map((a) => {
          const ativa = a === aba;
          return (
            <Pressable
              key={a}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              onPress={() => setAba(a)}
              style={[s.aba, { backgroundColor: ativa ? COR_ABA[a] : cores.cartao }]}
            >
              <Text style={[s.abaTexto, ativa && { fontWeight: '700' }]} numberOfLines={1}>
                {NOME_CURTO[a]} ({doHobby.filter((t) => t.status === a).length})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={lista}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={s.vazio}>
            {aba === 'quero'
              ? 'Nenhuma ideia salva ainda. Veja a aba Explorar!'
              : aba === 'explorado'
                ? 'Nada em “Feitos” ainda. Toque em “Já fiz” para registrar algo que você fez.'
                : `Nada em “${NOMES_STATUS_TEMA[aba]}” ainda.`}
          </Text>
        }
        renderItem={({ item }) => {
          const h = hobby(item.categoria);
          return (
            <Pressable
              onPress={() => router.push(`/tema/${item.id}`)}
              accessibilityRole="link"
              style={[s.item, { borderLeftColor: h.corForte }]}
            >
              <Text style={[s.etiqueta, { color: h.corForte }]}>
                {h.emoji} {h.nome} · {NOMES_TIPO[item.tipo]}
              </Text>
              <Text style={s.titulo} numberOfLines={2}>
                {item.titulo}
              </Text>
              {item.status === 'explorando' && <BarraProgresso valor={item.progresso / 100} cor={h.corForte} />}
              {item.status === 'explorado' && item.concluidoEm ? (
                <Text style={s.data}>
                  {situacaoDe(item) === 'parei' ? `✕ ${h.situacoes.parei}` : `✓ ${h.situacoes.feito}`} ·{' '}
                  {formatarData(item.concluidoEm)}
                  {notaDe(item) ? (
                    <Text style={{ color: cores.amareloForte }}>{'  ' + estrelas(notaDe(item))}</Text>
                  ) : null}
                </Text>
              ) : null}
            </Pressable>
          );
        }}
      />

      <View style={s.botoes}>
        <View style={{ flex: 1 }}>
          <Botao texto="✓ Já fiz" onPress={() => router.push(filtro ? `/tema/feito?hobby=${filtro}` : '/tema/feito')} />
        </View>
        <View style={{ flex: 1 }}>
          <Botao texto="+ Quero explorar" variante="secundario" onPress={() => router.push('/tema/novo')} />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  abas: { flexDirection: 'row', gap: 6 },
  filtros: { gap: 6, paddingRight: 8 },
  filtro: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  filtroTexto: { fontSize: 13, color: cores.texto },
  data: { fontSize: 13, color: cores.verdeForte, fontWeight: '600' },
  botoes: { flexDirection: 'row', gap: 8 },
  aba: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 999,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  abaTexto: { color: cores.texto, fontSize: 13 },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 32 },
  item: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: cores.borda,
    borderLeftWidth: 4,
  },
  etiqueta: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  titulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
});
