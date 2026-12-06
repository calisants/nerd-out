// Tela 2: Minha estante. Os livros separados em "Quero ler", "Lendo" e "Lido".
// Inclui também os livros registrados pelo "✓ Já fiz" (que ficam guardados como temas de Livros).
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { FotoMiniatura } from '../../components/foto';
import { BarraProgresso, Botao, Capa, progressoDoLivro } from '../../components/ui';
import { estrelas, notaDe, situacaoDe } from '../../lib/avaliacao';
import { useDados } from '../../lib/dados';
import { cores, raio } from '../../lib/tema';
import { Livro, NOMES_STATUS, StatusLivro, StatusTema, Tema } from '../../lib/types';

const ABAS: StatusLivro[] = ['quero-ler', 'lendo', 'lido'];
const COR_ABA: Record<StatusLivro, string> = { 'quero-ler': cores.amarelo, lendo: cores.rosa, lido: cores.verde };
const ABA_DO_TEMA: Record<StatusTema, StatusLivro> = { quero: 'quero-ler', explorando: 'lendo', explorado: 'lido' };

// Um item da estante: um livro da estante ou um livro registrado pelo "Já fiz".
type Item =
  | { tipo: 'livro'; id: string; quando: string; livro: Livro }
  | { tipo: 'tema'; id: string; quando: string; tema: Tema };

export default function Estante() {
  const { livros, temas } = useDados();
  const [aba, setAba] = useState<StatusLivro>('lendo');
  const itens: (Item & { aba: StatusLivro })[] = [
    ...livros.map((l) => ({
      tipo: 'livro' as const,
      id: l.id,
      quando: l.terminadoEm ?? l.criadoEm,
      livro: l,
      aba: l.status,
    })),
    ...temas
      .filter((t) => t.categoria === 'leitura')
      .map((t) => ({
        tipo: 'tema' as const,
        id: t.id,
        quando: t.concluidoEm ?? t.criadoEm,
        tema: t,
        aba: ABA_DO_TEMA[t.status],
      })),
  ];
  const lista = itens.filter((i) => i.aba === aba).sort((a, b) => b.quando.localeCompare(a.quando));

  return (
    <View style={s.tela}>
      <View style={s.abas}>
        {ABAS.map((a) => {
          const ativa = a === aba;
          const qtd = itens.filter((i) => i.aba === a).length;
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
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        ListEmptyComponent={<Text style={s.vazio}>Nenhum livro em “{NOMES_STATUS[aba]}” ainda.</Text>}
        renderItem={({ item }) => {
          if (item.tipo === 'tema') {
            const t = item.tema;
            const nota = notaDe(t);
            return (
              <Link href={`/tema/${t.id}`} asChild>
                <Pressable style={s.item}>
                  {t.detalhes?.foto ? (
                    <FotoMiniatura caminho={t.detalhes.foto} />
                  ) : (
                    <Capa livro={{ titulo: t.titulo }} largura={52} />
                  )}
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.titulo} numberOfLines={2}>
                      {t.titulo}
                    </Text>
                    {t.detalhes?.autor ? (
                      <Text style={s.autor} numberOfLines={1}>
                        {t.detalhes.autor}
                      </Text>
                    ) : null}
                    {situacaoDe(t) === 'parei' && <Text style={s.autor}>✕ Abandonei</Text>}
                    {nota ? <Text style={{ color: cores.amareloForte }}>{estrelas(nota)}</Text> : null}
                  </View>
                </Pressable>
              </Link>
            );
          }
          const l = item.livro;
          return (
            <Link href={`/livro/${l.id}`} asChild>
              <Pressable style={s.item}>
                <Capa livro={l} largura={52} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.titulo} numberOfLines={2}>
                    {l.titulo}
                  </Text>
                  <Text style={s.autor} numberOfLines={1}>
                    {l.autor}
                  </Text>
                  {l.status === 'lendo' && <BarraProgresso valor={progressoDoLivro(l)} />}
                </View>
              </Pressable>
            </Link>
          );
        }}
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
