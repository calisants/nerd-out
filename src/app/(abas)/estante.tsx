// Tela 2: Minha estante. Os livros separados em "Quero ler", "Lendo" e "Lido".
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao, Capa, progressoDoLivro } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { cores, raio } from '../../lib/tema';
import { NOMES_STATUS, StatusLivro } from '../../lib/types';

const ABAS: StatusLivro[] = ['quero-ler', 'lendo', 'lido'];
const COR_ABA: Record<StatusLivro, string> = { 'quero-ler': cores.amarelo, lendo: cores.rosa, lido: cores.verde };

export default function Estante() {
  const { livros } = useDados();
  const [aba, setAba] = useState<StatusLivro>('lendo');
  const lista = livros.filter((l) => l.status === aba);

  return (
    <View style={s.tela}>
      <View style={s.abas}>
        {ABAS.map((a) => {
          const ativa = a === aba;
          const qtd = livros.filter((l) => l.status === a).length;
          return (
            <Pressable
              key={a}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              onPress={() => setAba(a)}
              style={[s.aba, { backgroundColor: ativa ? COR_ABA[a] : cores.cartao }]}
            >
              <Text style={[s.abaTexto, ativa && { fontWeight: '700' }]}>
                {NOMES_STATUS[a]} ({qtd})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={lista}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={s.vazio}>Nenhum livro em "{NOMES_STATUS[aba]}" ainda.</Text>
        }
        renderItem={({ item }) => (
          <Link href={`/livro/${item.id}`} asChild>
            <Pressable style={s.item}>
              <Capa livro={item} largura={52} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.titulo} numberOfLines={2}>
                  {item.titulo}
                </Text>
                <Text style={s.autor} numberOfLines={1}>
                  {item.autor}
                </Text>
                {item.status === 'lendo' && <BarraProgresso valor={progressoDoLivro(item)} />}
              </View>
            </Pressable>
          </Link>
        )}
      />

      <Botao texto="+ Adicionar livro" onPress={() => router.push('/livro/novo')} />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' },
  abas: { flexDirection: 'row', gap: 8 },
  aba: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  abaTexto: { color: cores.texto, fontSize: 14 },
  vazio: { color: cores.textoSuave, textAlign: 'center', marginTop: 32 },
  item: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
  },
  titulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  autor: { fontSize: 13, color: cores.textoSuave },
});
