// Tela 1: Início. Mostra o resumo da sua leitura em 4 cartões coloridos.
import { Link, router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao, Capa, Cartao, progressoDoLivro, Titulo } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { calcularSequencia, formatarData } from '../../lib/datas';
import { cores, raio } from '../../lib/tema';

function CartaoNumero({ rotulo, valor, fundo }: { rotulo: string; valor: string; fundo: string }) {
  return (
    <View style={[s.numero, { backgroundColor: fundo }]}>
      <Text style={s.numeroRotulo}>{rotulo}</Text>
      <Text style={s.numeroValor} numberOfLines={1}>
        {valor}
      </Text>
    </View>
  );
}

export default function Inicio() {
  const { livros, anotacoes, diasComLeitura, carregado, sessao, sair } = useDados();

  const anoAtual = new Date().getFullYear();
  const lidosNoAno = livros.filter(
    (l) => l.status === 'lido' && l.terminadoEm && new Date(l.terminadoEm).getFullYear() === anoAtual
  ).length;
  const lendo = livros.filter((l) => l.status === 'lendo');
  const sequencia = calcularSequencia(new Set(diasComLeitura));

  // Gênero favorito = o gênero que mais aparece na estante.
  const contagem: Record<string, number> = {};
  livros.forEach((l) => {
    if (l.genero) contagem[l.genero] = (contagem[l.genero] ?? 0) + 1;
  });
  const generoFavorito = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  const ultimas = anotacoes.slice(0, 3);

  if (!carregado) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <ActivityIndicator color={cores.lilasForte} size="large" />
        <Text style={s.vazio}>Buscando sua estante…</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.saudacao}>Seu diário de leitura</Text>

      <View style={s.grade}>
        <CartaoNumero rotulo="Lidos este ano" valor={String(lidosNoAno)} fundo={cores.lilas} />
        <CartaoNumero rotulo="Lendo agora" valor={String(lendo.length)} fundo={cores.rosa} />
        <CartaoNumero rotulo="Sequência" valor={`${sequencia} ${sequencia === 1 ? 'dia' : 'dias'}`} fundo={cores.verde} />
        <CartaoNumero rotulo="Gênero favorito" valor={generoFavorito} fundo={cores.amarelo} />
      </View>

      <Cartao>
        <Titulo>Lendo agora</Titulo>
        {lendo.length === 0 ? (
          <Text style={s.vazio}>Nenhum livro em leitura. Que tal começar um?</Text>
        ) : (
          lendo.map((livro) => (
            <Link key={livro.id} href={`/livro/${livro.id}`} asChild>
              <Pressable style={s.linhaLivro}>
                <Capa livro={livro} largura={44} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={s.livroTitulo} numberOfLines={1}>
                    {livro.titulo}
                  </Text>
                  <BarraProgresso valor={progressoDoLivro(livro)} />
                  <Text style={s.livroInfo}>
                    {livro.totalPaginas
                      ? `Página ${livro.paginaAtual} de ${livro.totalPaginas}`
                      : `Página ${livro.paginaAtual}`}
                  </Text>
                </View>
              </Pressable>
            </Link>
          ))
        )}
        <View style={{ marginTop: 8 }}>
          <Botao texto="+ Adicionar livro" onPress={() => router.push('/livro/novo')} />
        </View>
      </Cartao>

      <Cartao>
        <Titulo>Últimas anotações</Titulo>
        {ultimas.length === 0 ? (
          <Text style={s.vazio}>Suas reflexões e citações vão aparecer aqui.</Text>
        ) : (
          ultimas.map((a) => {
            const livro = livros.find((l) => l.id === a.livroId);
            return (
              <View key={a.id} style={s.anotacao}>
                <Text style={s.anotacaoTexto} numberOfLines={3}>
                  {a.tipo === 'citacao' ? `“${a.texto}”` : a.texto}
                </Text>
                <Text style={s.livroInfo}>
                  {livro?.titulo ?? 'Livro removido'} · {formatarData(a.criadoEm)}
                </Text>
              </View>
            );
          })
        )}
      </Cartao>

      <View style={s.conta}>
        <Text style={s.livroInfo}>Conta: {sessao?.user.email}</Text>
        <Pressable onPress={sair} accessibilityRole="button">
          <Text style={s.sair}>Sair</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  saudacao: { fontSize: 24, fontWeight: '800', color: cores.texto },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  numero: { flexBasis: '47%', flexGrow: 1, borderRadius: raio, padding: 14, gap: 4 },
  numeroRotulo: { fontSize: 13, color: cores.textoSuave },
  numeroValor: { fontSize: 22, fontWeight: '800', color: cores.texto },
  vazio: { color: cores.textoSuave, marginBottom: 8 },
  linhaLivro: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 },
  livroTitulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  livroInfo: { fontSize: 13, color: cores.textoSuave },
  anotacao: { borderLeftWidth: 3, borderLeftColor: cores.rosaForte, paddingLeft: 10, marginBottom: 12, gap: 4 },
  conta: { alignItems: 'center', gap: 6, paddingVertical: 8 },
  sair: { color: cores.rosaForte, fontSize: 15, fontWeight: '600' },
  anotacaoTexto: { fontSize: 15, color: cores.texto },
});
