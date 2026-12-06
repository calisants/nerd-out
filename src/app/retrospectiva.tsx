// Retrospectiva do ano: "Em 2026 você leu 12 livros e criou 3 apps", com números e favoritos.
// Dá para trocar o ano, copiar o resumo ou compartilhar.
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Titulo } from '../components/ui';
import { estrelas } from '../lib/avaliacao';
import { useDados } from '../lib/dados';
import { hobby } from '../lib/hobbies';
import { anosComAtividade, calcularRetrospectiva, fraseDoHobby, textoParaCompartilhar } from '../lib/retrospectiva';
import { cores, raio } from '../lib/tema';

function Numero({ valor, rotulo, fundo }: { valor: string; rotulo: string; fundo: string }) {
  return (
    <View style={[s.numero, { backgroundColor: fundo }]}>
      <Text style={s.numeroValor}>{valor}</Text>
      <Text style={s.numeroRotulo}>{rotulo}</Text>
    </View>
  );
}

export default function TelaRetrospectiva() {
  const dados = useDados();
  const anos = anosComAtividade(dados.livros, dados.temas);
  const [ano, setAno] = useState(anos[0]);
  const [aviso, setAviso] = useState<string | null>(null);
  const r = calcularRetrospectiva(dados, ano);

  async function compartilhar() {
    const texto = textoParaCompartilhar(r);
    setAviso(null);
    try {
      if (Platform.OS !== 'web') {
        await Share.share({ message: texto });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text: texto });
        return;
      }
      await navigator.clipboard.writeText(texto);
      setAviso('Resumo copiado! Agora é só colar onde quiser.');
    } catch {
      // A pessoa fechou a janela de compartilhar: não precisa avisar nada.
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoParaCompartilhar(r));
      setAviso('Resumo copiado! Agora é só colar onde quiser.');
    } catch {
      setAviso('Não consegui copiar. Tente tirar um print da tela.');
    }
  }

  return (
    <ScrollView contentContainerStyle={s.tela}>
      {anos.length > 1 && (
        <View style={s.anos}>
          {anos.map((a) => (
            <Pressable
              key={a}
              onPress={() => setAno(a)}
              accessibilityRole="tab"
              accessibilityState={{ selected: a === ano }}
              style={[s.ano, a === ano && s.anoAtivo]}
            >
              <Text style={[s.anoTexto, a === ano && { fontWeight: '700' }]}>{a}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={s.capa}>
        <Text style={s.capaEtiqueta}>✨ Retrospectiva {r.ano}</Text>
        <Text style={s.frase}>{r.frase}</Text>
        {r.porHobby.length > 0 && (
          <View style={s.hobbies}>
            {r.porHobby.map((p) => {
              const h = hobby(p.hobbyId);
              return (
                <View key={p.hobbyId} style={[s.hobby, { backgroundColor: h.cor, borderColor: h.corForte }]}>
                  <Text style={s.hobbyTexto}>
                    {h.emoji} {fraseDoHobby(p.hobbyId, p.total).replace(/^\S+ /, '')}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={s.grade}>
        <Numero valor={String(r.total)} rotulo={r.total === 1 ? 'coisa feita' : 'coisas feitas'} fundo={cores.lilas} />
        <Numero valor={r.mesMaisAtivo ?? '—'} rotulo="mês mais ativo" fundo={cores.rosa} />
        <Numero
          valor={String(r.diasAtivos)}
          rotulo={r.diasAtivos === 1 ? 'dia ativo' : 'dias ativos'}
          fundo={cores.verde}
        />
        <Numero
          valor={String(r.maiorSequencia)}
          rotulo={r.maiorSequencia === 1 ? 'dia seguido (recorde)' : 'dias seguidos (recorde)'}
          fundo={cores.amarelo}
        />
        <Numero
          valor={r.media ? r.media.toFixed(1).replace('.', ',') + ' ★' : '—'}
          rotulo="nota média"
          fundo={cores.azul}
        />
        <Numero
          valor={String(r.descobertas)}
          rotulo={r.descobertas === 1 ? 'descoberta anotada' : 'descobertas anotadas'}
          fundo={cores.menta}
        />
      </View>

      {r.favoritos.length > 0 && (
        <Cartao>
          <Titulo>Seus 5 estrelas</Titulo>
          {r.favoritos.map((f) => (
            <View key={f.id} style={s.favorito}>
              <Text style={{ fontSize: 20 }}>{hobby(f.categoria).emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.favoritoTitulo} numberOfLines={2}>
                  {f.titulo}
                </Text>
                <Text style={{ color: cores.amareloForte }}>{estrelas(5)}</Text>
              </View>
            </View>
          ))}
        </Cartao>
      )}

      <Cartao>
        <Titulo>
          Conquistas ({r.conquistasGanhas.length} de {r.totalConquistas})
        </Titulo>
        {r.conquistasGanhas.length ? (
          <Text style={s.emojis}>{r.conquistasGanhas.map((c) => c.emoji).join('  ')}</Text>
        ) : (
          <Text style={s.suave}>Nenhuma ainda. Veja na Minha jornada como ganhar.</Text>
        )}
      </Cartao>

      <View style={{ gap: 8 }}>
        <Botao texto="Compartilhar" onPress={compartilhar} />
        {Platform.OS === 'web' && <Botao texto="Copiar resumo" variante="secundario" onPress={copiar} />}
        {aviso && <Text style={s.aviso}>{aviso}</Text>}
        <Text style={s.suave}>Dica: para guardar como imagem, tire um print desta tela.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  anos: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  ano: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  anoAtivo: { backgroundColor: cores.lilas, borderColor: cores.lilasForte },
  anoTexto: { fontSize: 14, color: cores.texto },
  capa: {
    backgroundColor: cores.lilas,
    borderRadius: raio,
    padding: 20,
    gap: 12,
    borderWidth: 2,
    borderColor: cores.lilasForte,
  },
  capaEtiqueta: { fontSize: 13, fontWeight: '800', color: cores.lilasForte, textTransform: 'uppercase' },
  frase: { fontSize: 24, fontWeight: '800', color: cores.texto, lineHeight: 31 },
  hobbies: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hobby: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  hobbyTexto: { fontSize: 14, color: cores.texto, fontWeight: '600' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  numero: { flexBasis: '46%', flexGrow: 1, borderRadius: raio, padding: 14, gap: 2 },
  numeroValor: { fontSize: 24, fontWeight: '800', color: cores.texto },
  numeroRotulo: { fontSize: 13, color: cores.textoSuave },
  favorito: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 6 },
  favoritoTitulo: { fontSize: 15, fontWeight: '600', color: cores.texto },
  emojis: { fontSize: 28, lineHeight: 40 },
  suave: { fontSize: 14, color: cores.textoSuave },
  aviso: { fontSize: 14, color: cores.verdeForte, fontWeight: '600' },
});
