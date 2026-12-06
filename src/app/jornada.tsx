// Tela "Minha jornada": quanto você fez em cada hobby, suas conquistas e uma linha do tempo.
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao, Cartao, Titulo } from '../components/ui';
import { useDados } from '../lib/dados';
import { estrelas } from '../lib/avaliacao';
import { formatarData } from '../lib/datas';
import { hobby } from '../lib/hobbies';
import {
  agruparPorMes,
  calcularConquistas,
  contarPorHobby,
  listarFeitos,
  noPeriodo,
  NOMES_PERIODO,
  Periodo,
} from '../lib/jornada';
import { cores, raio } from '../lib/tema';

export default function MinhaJornada() {
  const dados = useDados();
  const [periodo, setPeriodo] = useState<Periodo>('mes');

  const todos = listarFeitos(dados.livros, dados.temas);
  const doPeriodo = todos.filter((f) => noPeriodo(f.quando, periodo));
  const feitos = doPeriodo.filter((f) => !f.parei);
  const comNota = feitos.filter((f) => f.nota > 0);
  const media = comNota.length ? comNota.reduce((a, f) => a + f.nota, 0) / comNota.length : 0;
  const deNovo = feitos.filter((f) => f.deNovo === true).length;
  const porHobby = contarPorHobby(feitos);
  const conquistas = calcularConquistas(dados);
  const ganhas = conquistas.filter((c) => c.atual >= c.meta);
  // Primeiro as ganhas; depois as que faltam, as mais perto de ganhar primeiro.
  const ordenadas = [
    ...ganhas,
    ...conquistas.filter((c) => c.atual < c.meta).sort((a, b) => b.atual / b.meta - a.atual / a.meta),
  ];
  const linhaDoTempo = agruparPorMes(doPeriodo);

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Pressable onPress={() => router.push('/retrospectiva')} accessibilityRole="button" style={s.retro}>
        <Text style={s.retroTexto}>✨ Ver minha retrospectiva {new Date().getFullYear()}</Text>
        <Text style={s.retroTexto}>→</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/compartilhar')} accessibilityRole="button" style={s.retro}>
        <Text style={s.retroTexto}>👭 Compartilhar conquistas</Text>
        <Text style={s.retroTexto}>→</Text>
      </Pressable>

      <View style={s.periodos}>
        {(Object.keys(NOMES_PERIODO) as Periodo[]).map((p) => (
          <Pressable
            key={p}
            onPress={() => setPeriodo(p)}
            accessibilityRole="tab"
            accessibilityState={{ selected: periodo === p }}
            style={[s.periodo, periodo === p && s.periodoAtivo]}
          >
            <Text style={[s.periodoTexto, periodo === p && { fontWeight: '700' }]}>{NOMES_PERIODO[p]}</Text>
          </Pressable>
        ))}
      </View>

      <Cartao style={{ backgroundColor: cores.lilas, borderColor: cores.lilas }}>
        <Text style={s.grande}>
          {feitos.length} {feitos.length === 1 ? 'coisa feita' : 'coisas feitas'}
        </Text>
        <Text style={s.suave}>{periodo === 'tudo' ? 'desde o começo' : NOMES_PERIODO[periodo].toLowerCase()}</Text>
        {(comNota.length > 0 || deNovo > 0) && (
          <Text style={[s.suave, { marginTop: 6 }]}>
            {comNota.length > 0 ? `Nota média: ${media.toFixed(1).replace('.', ',')} ★` : ''}
            {comNota.length > 0 && deNovo > 0 ? ' · ' : ''}
            {deNovo > 0 ? `${deNovo} que você faria de novo` : ''}
          </Text>
        )}
        {porHobby.length > 0 && (
          <View style={s.contas}>
            {porHobby.map(({ hobbyId, total }) => {
              const h = hobby(hobbyId);
              return (
                <View key={hobbyId} style={[s.conta, { backgroundColor: cores.cartao, borderColor: h.corForte }]}>
                  <Text style={s.contaTexto}>
                    {h.emoji} <Text style={{ fontWeight: '800' }}>{total}</Text>{' '}
                    {total === 1 ? h.unidade[0] : h.unidade[1]}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </Cartao>

      <Cartao>
        <Titulo>
          Conquistas ({ganhas.length} de {conquistas.length})
        </Titulo>
        <View style={s.selos}>
          {ordenadas.map((c) => {
            const ganhou = c.atual >= c.meta;
            return (
              <View key={c.id} style={[s.selo, ganhou ? s.seloGanho : s.seloFalta]}>
                <Text style={[s.seloEmoji, !ganhou && { opacity: 0.35 }]}>{c.emoji}</Text>
                <Text style={s.seloTitulo}>{c.titulo}</Text>
                {ganhou ? (
                  <Text style={s.seloGanhoTexto}>✓ Conquistada!</Text>
                ) : (
                  <>
                    <Text style={s.seloComo}>{c.comoGanhar}</Text>
                    <View style={{ alignSelf: 'stretch', gap: 4 }}>
                      <BarraProgresso valor={c.atual / c.meta} />
                      <Text style={s.seloConta}>
                        {Math.min(c.atual, c.meta)} de {c.meta}
                      </Text>
                    </View>
                  </>
                )}
              </View>
            );
          })}
        </View>
      </Cartao>

      <Cartao>
        <Titulo>Linha do tempo</Titulo>
        {linhaDoTempo.length === 0 ? (
          <View style={{ gap: 12 }}>
            <Text style={s.suave}>
              Nada feito {periodo === 'tudo' ? 'ainda' : NOMES_PERIODO[periodo].toLowerCase()}. Registre algo que você
              fez, como um app que criou ou uma receita que testou.
            </Text>
            <Botao texto="✓ Registrar o que já fiz" onPress={() => router.push('/tema/feito')} />
          </View>
        ) : (
          linhaDoTempo.map((g) => (
            <View key={g.mes} style={{ marginBottom: 8 }}>
              <Text style={s.mes}>{g.mes}</Text>
              {g.itens.map((f) => {
                const h = hobby(f.categoria);
                return (
                  <Link key={f.id} href={f.href as any} asChild>
                    <Pressable style={s.item} accessibilityRole="link">
                      <View style={[s.ponto, { backgroundColor: h.cor, borderColor: h.corForte }]}>
                        <Text style={{ fontSize: 16 }}>{h.emoji}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.itemTitulo} numberOfLines={2}>
                          {f.titulo}
                        </Text>
                        <Text style={s.itemData}>
                          {h.nome} · {formatarData(f.quando)}
                          {f.parei ? ` · ${h.situacoes.parei}` : ''}
                        </Text>
                        {(f.nota > 0 || f.deNovo !== null) && (
                          <Text style={s.itemData}>
                            {f.nota > 0 ? <Text style={{ color: cores.amareloForte }}>{estrelas(f.nota)}</Text> : null}
                            {f.nota > 0 && f.deNovo !== null ? '  ' : ''}
                            {f.deNovo === true ? '👍 faria de novo' : f.deNovo === false ? '👎 não faria de novo' : ''}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                  </Link>
                );
              })}
            </View>
          ))
        )}
      </Cartao>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  periodos: { flexDirection: 'row', gap: 6 },
  retro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: cores.cartao,
    borderRadius: raio,
    borderWidth: 1,
    borderColor: cores.lilasForte,
    padding: 14,
  },
  retroTexto: { fontSize: 15, fontWeight: '700', color: cores.lilasForte },
  periodo: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    alignItems: 'center',
  },
  periodoAtivo: { backgroundColor: cores.lilas, borderColor: cores.lilasForte },
  periodoTexto: { fontSize: 13, color: cores.texto },
  grande: { fontSize: 28, fontWeight: '800', color: cores.texto },
  suave: { fontSize: 14, color: cores.textoSuave, lineHeight: 20 },
  contas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  conta: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  contaTexto: { fontSize: 14, color: cores.texto },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  selo: {
    flexBasis: '46%',
    flexGrow: 1,
    borderRadius: raio,
    padding: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  seloGanho: { backgroundColor: cores.amarelo, borderColor: cores.amareloForte },
  seloFalta: { backgroundColor: cores.fundo, borderColor: cores.borda },
  seloEmoji: { fontSize: 30 },
  seloTitulo: { fontSize: 14, fontWeight: '700', color: cores.texto, textAlign: 'center' },
  seloGanhoTexto: { fontSize: 12, fontWeight: '700', color: cores.amareloForte },
  seloComo: { fontSize: 12, color: cores.textoSuave, textAlign: 'center' },
  seloConta: { fontSize: 11, color: cores.textoSuave, textAlign: 'center' },
  mes: { fontSize: 13, fontWeight: '700', color: cores.textoSuave, textTransform: 'uppercase', marginVertical: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  ponto: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  itemTitulo: { fontSize: 15, fontWeight: '600', color: cores.texto },
  itemData: { fontSize: 12, color: cores.textoSuave },
});
