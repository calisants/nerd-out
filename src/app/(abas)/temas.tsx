// Tela Meus temas: tudo que você salvou ou está explorando, separado por andamento.
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby, NOMES_TIPO } from '../../lib/hobbies';
import { cores, raio } from '../../lib/tema';
import { NOMES_STATUS_TEMA, StatusTema } from '../../lib/types';

const ABAS: StatusTema[] = ['quero', 'explorando', 'explorado'];
const NOME_CURTO: Record<StatusTema, string> = { quero: 'Quero', explorando: 'Explorando', explorado: 'Feitos' };
const COR_ABA: Record<StatusTema, string> = { quero: cores.amarelo, explorando: cores.rosa, explorado: cores.verde };

export default function MeusTemas() {
  const { temas } = useDados();
  const [aba, setAba] = useState<StatusTema>(() =>
    temas.some((t) => t.status === 'explorando') ? 'explorando' : 'quero',
  );
  const lista = temas.filter((t) => t.status === aba);

  return (
    <View style={s.tela}>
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
                {NOME_CURTO[a]} ({temas.filter((t) => t.status === a).length})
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
            </Pressable>
          );
        }}
      />

      <Botao texto="+ Criar meu próprio tema" onPress={() => router.push('/tema/novo')} />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  abas: { flexDirection: 'row', gap: 6 },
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
