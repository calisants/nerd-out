// Tela Explorar: sugestões de temas, receitas, projetos e experiências, por hobby.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Botao } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { hobby, NOMES_TIPO } from '../../lib/hobbies';
import { cores, raio } from '../../lib/tema';

export default function Explorar() {
  const { hobbies, temas, salvarSugestao } = useDados();
  const [filtro, setFiltro] = useState<string>('todos');
  const salvas = new Map(temas.filter((t) => t.sugestaoId).map((t) => [t.sugestaoId!, t.id]));

  const lista = hobbies
    .filter((id) => filtro === 'todos' || filtro === id)
    .flatMap((id) => hobby(id).sugestoes.map((sugestao) => ({ hobbyId: id, sugestao })));

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.intro}>
        Ideias escolhidas para os seus hobbies. Salve as que despertarem sua curiosidade e elas vão para “Meus temas”.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filtros}>
        {['todos', ...hobbies].map((id) => {
          const ativo = filtro === id;
          const h = id === 'todos' ? null : hobby(id);
          return (
            <Pressable
              key={id}
              onPress={() => setFiltro(id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativo }}
              style={[
                s.filtro,
                ativo && { backgroundColor: h ? h.cor : cores.lilas, borderColor: h ? h.corForte : cores.lilasForte },
              ]}
            >
              <Text style={[s.filtroTexto, ativo && { fontWeight: '700' }]}>
                {h ? `${h.emoji} ${h.nome}` : 'Todos'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {lista.map(({ hobbyId, sugestao }) => {
        const h = hobby(hobbyId);
        const temaId = salvas.get(sugestao.id);
        return (
          <View key={sugestao.id} style={[s.card, { borderLeftColor: h.corForte }]}>
            <Text style={[s.etiqueta, { color: h.corForte }]}>
              {h.emoji} {h.nome} · {NOMES_TIPO[sugestao.tipo]}
            </Text>
            <Text style={s.titulo}>{sugestao.titulo}</Text>
            <Text style={s.descricao}>{sugestao.descricao}</Text>
            {temaId ? (
              <Pressable onPress={() => router.push(`/tema/${temaId}`)} accessibilityRole="button">
                <Text style={s.salvo}>Salvo ✓ Abrir tema</Text>
              </Pressable>
            ) : (
              <Botao texto="Salvar ideia" variante="secundario" onPress={() => salvarSugestao(hobbyId, sugestao)} />
            )}
          </View>
        );
      })}

      <Botao texto="Escolher meus hobbies" variante="secundario" onPress={() => router.push('/hobbies')} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  intro: { fontSize: 15, color: cores.textoSuave, lineHeight: 21 },
  filtros: { gap: 8, paddingVertical: 4 },
  filtro: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  filtroTexto: { fontSize: 14, color: cores.texto },
  card: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: cores.borda,
    borderLeftWidth: 4,
  },
  etiqueta: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  titulo: { fontSize: 17, fontWeight: '700', color: cores.texto },
  descricao: { fontSize: 14, color: cores.textoSuave, lineHeight: 20, marginBottom: 6 },
  salvo: { color: cores.verdeForte, fontWeight: '700', fontSize: 15 },
});
