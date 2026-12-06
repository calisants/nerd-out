// Tela Início: "Seu repertório de curiosidades", no estilo da tela de referência.
import { Link, router } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Opcoes } from '../../components/avaliacao';
import { Rosca } from '../../components/graficos';
import { BarraProgresso, Botao, Cartao, progressoDoLivro, Titulo } from '../../components/ui';
import { useDados } from '../../lib/dados';
import { calcularSequencia, formatarData } from '../../lib/datas';
import { itensPorHobby, hobbyFavorito, sugestoesPara } from '../../lib/estatisticas';
import { hobby, HOBBIES } from '../../lib/hobbies';
import { calcularConquistas, listarFeitos, noPeriodo } from '../../lib/jornada';
import { estaInstalado } from '../../lib/instalar';
import { Aparencia, aparenciaEscolhida, cores, modoEscuro, mudarAparencia, raio } from '../../lib/tema';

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
  const { livros, temas, registros, anotacoes, diasComLeitura, hobbies, carregado, sessao, sair, salvarSugestao } =
    useDados();

  if (!carregado) {
    return (
      <View style={s.carregando}>
        <ActivityIndicator color={cores.lilasForte} size="large" />
        <Text style={s.suave}>Buscando seu repertório…</Text>
      </View>
    );
  }

  const sequencia = calcularSequencia(new Set(diasComLeitura));
  const favorito = hobbyFavorito(livros, temas);
  const ideiasSalvas = temas.filter((t) => t.status === 'quero').length;
  const contagem = itensPorHobby(livros, temas);
  const totalItens = Object.values(contagem).reduce((a, b) => a + b, 0);
  const dadosRosca = HOBBIES.filter((h) => contagem[h.id]).map((h) => ({
    nome: h.nome,
    valor: contagem[h.id],
    cor: h.corForte,
  }));
  const sugestoes = sugestoesPara(hobbies, temas, 3);
  // "Coisas feitas" conta igual à Minha jornada: livros lidos + temas em "Feitos" (sem os abandonados).
  const feitos = listarFeitos(livros, temas).filter((f) => !f.parei);
  const feitosNoMes = feitos.filter((f) => noPeriodo(f.quando, 'mes')).length;
  const conquistas = calcularConquistas({ livros, temas, registros, anotacoes, diasComLeitura });
  const ganhas = conquistas.filter((c) => c.atual >= c.meta).length;

  // "Últimos temas" junta temas em andamento e livros sendo lidos.
  const ultimos = [
    ...temas
      .filter((t) => t.status !== 'quero')
      .map((t) => ({
        id: t.id,
        titulo: t.titulo,
        progresso: t.progresso / 100,
        cor: hobby(t.categoria).corForte,
        href: `/tema/${t.id}`,
        quando: t.criadoEm,
      })),
    ...livros
      .filter((l) => l.status === 'lendo')
      .map((l) => ({
        id: l.id,
        titulo: l.titulo,
        progresso: progressoDoLivro(l),
        cor: hobby('leitura').corForte,
        href: `/livro/${l.id}`,
        quando: l.criadoEm,
      })),
  ]
    .sort((a, b) => b.quando.localeCompare(a.quando))
    .slice(0, 4);

  // Últimas descobertas e reflexões, incluindo anotações de livros.
  const ultimosRegistros = [
    ...registros.map((r) => ({
      id: r.id,
      texto: r.texto,
      tipo: r.tipo === 'descoberta' ? 'Descoberta' : 'Reflexão',
      cor: hobby(r.categoria).corForte,
      quando: r.criadoEm,
    })),
    ...anotacoes.map((a) => ({
      id: a.id,
      texto: a.texto,
      tipo: a.tipo === 'citacao' ? 'Citação' : 'Reflexão',
      cor: hobby('leitura').corForte,
      quando: a.criadoEm,
    })),
  ]
    .sort((a, b) => b.quando.localeCompare(a.quando))
    .slice(0, 3);

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.titulo}>Seu repertório de curiosidades</Text>

      <View style={s.grade}>
        <CartaoNumero rotulo="Coisas feitas" valor={String(feitos.length)} fundo={cores.lilas} />
        <CartaoNumero rotulo="Ideias salvas" valor={String(ideiasSalvas)} fundo={cores.rosa} />
        <CartaoNumero
          rotulo="Sequência"
          valor={`${sequencia} ${sequencia === 1 ? 'dia' : 'dias'}`}
          fundo={cores.verde}
        />
        <CartaoNumero rotulo="Hobby favorito" valor={favorito ? favorito.nome : '—'} fundo={cores.amarelo} />
      </View>

      <Pressable onPress={() => router.push('/jornada')} accessibilityRole="link" style={s.jornada}>
        <Text style={{ fontSize: 28 }}>🏆</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.jornadaTitulo}>Minha jornada</Text>
          <Text style={s.suave}>
            {feitosNoMes} {feitosNoMes === 1 ? 'coisa feita' : 'coisas feitas'} este mês · {ganhas} de{' '}
            {conquistas.length} conquistas
          </Text>
        </View>
        <Text style={s.link}>Ver →</Text>
      </Pressable>

      <View style={s.duasColunas}>
        <Cartao style={s.coluna}>
          <Titulo style={{ marginBottom: 2 }}>🎡 Roleta</Titulo>
          <Text style={[s.suave, { marginBottom: 12 }]}>
            Sem ideia do que fazer? Gire a roleta para sortear um desafio rápido ou uma ideia para explorar.
          </Text>
          <Botao texto="Girar a roleta" onPress={() => router.push('/roleta')} />
        </Cartao>

        <Cartao style={s.coluna}>
          <Titulo>Seu repertório</Titulo>
          {totalItens === 0 ? (
            <Text style={s.suave}>Salve ideias ou livros para ver como seus interesses se dividem.</Text>
          ) : (
            <View style={s.repertorio}>
              <Rosca dados={dadosRosca} tamanho={140} />
              <View style={{ flex: 1, gap: 8, minWidth: 140 }}>
                {dadosRosca.map((d) => (
                  <View key={d.nome} style={s.legenda}>
                    <View style={[s.bolinha, { backgroundColor: d.cor }]} />
                    <Text style={s.legendaNome} numberOfLines={1}>
                      {d.nome}
                    </Text>
                    <Text style={s.legendaPct}>{Math.round((d.valor / totalItens) * 100)}%</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Cartao>
      </View>

      <Cartao>
        <Titulo>Últimos temas</Titulo>
        {ultimos.length === 0 ? (
          <Text style={s.suave}>Quando você começar a explorar um tema ou livro, ele aparece aqui.</Text>
        ) : (
          ultimos.map((u, i) => (
            <Link key={u.id} href={u.href as any} asChild>
              <Pressable style={s.ultimo}>
                <View style={s.posicao}>
                  <Text style={s.posicaoTexto}>{i + 1}</Text>
                </View>
                <Text style={s.ultimoTitulo} numberOfLines={1}>
                  {u.titulo}
                </Text>
                <View style={{ width: 90 }}>
                  <BarraProgresso valor={u.progresso} cor={u.cor} />
                </View>
              </Pressable>
            </Link>
          ))
        )}
      </Cartao>

      <Cartao>
        <Titulo>Sugestões para explorar</Titulo>
        {sugestoes.length === 0 ? (
          <Text style={s.suave}>Você já salvou todas as sugestões dos seus hobbies! Escolha mais hobbies abaixo.</Text>
        ) : (
          sugestoes.map(({ hobbyId, sugestao }) => (
            <View key={sugestao.id} style={[s.sugestao, { backgroundColor: hobby(hobbyId).cor }]}>
              <Text style={{ fontSize: 18 }}>{hobby(hobbyId).emoji}</Text>
              <Text style={s.sugestaoTitulo} numberOfLines={2}>
                {sugestao.titulo}
              </Text>
              <Pressable onPress={() => salvarSugestao(hobbyId, sugestao)} accessibilityRole="button" hitSlop={8}>
                <Text style={[s.salvar, { color: hobby(hobbyId).corForte }]}>Salvar</Text>
              </Pressable>
            </View>
          ))
        )}
        <Pressable onPress={() => router.push('/explorar')} accessibilityRole="button" style={{ marginTop: 4 }}>
          <Text style={s.link}>Ver todas as sugestões →</Text>
        </Pressable>
      </Cartao>

      <Cartao>
        <Titulo>Últimas descobertas</Titulo>
        {ultimosRegistros.length === 0 ? (
          <Text style={s.suave}>Abra um tema ou livro para anotar o que descobriu ou pensou.</Text>
        ) : (
          ultimosRegistros.map((r) => (
            <View key={r.id} style={[s.registro, { borderLeftColor: r.cor }]}>
              <Text style={[s.etiqueta, { color: r.cor }]}>{r.tipo}</Text>
              <Text style={s.registroTexto} numberOfLines={3}>
                {r.texto}
              </Text>
              <Text style={s.suavePequeno}>{formatarData(r.quando)}</Text>
            </View>
          ))
        )}
      </Cartao>

      <Cartao>
        <Titulo>Mais</Titulo>
        {!estaInstalado() && (
          <LinhaMais emoji="📲" texto="Instalar no celular" onPress={() => router.push('/instalar')} />
        )}
        <LinhaMais
          emoji="✨"
          texto={`Retrospectiva ${new Date().getFullYear()}`}
          onPress={() => router.push('/retrospectiva')}
        />
        <LinhaMais emoji="👭" texto="Compartilhar conquistas" onPress={() => router.push('/compartilhar')} />
        <LinhaMais
          emoji="🧩"
          texto={`Escolher meus hobbies (${hobbies.length})`}
          onPress={() => router.push('/hobbies')}
        />
        {Platform.OS === 'web' && (
          <View style={s.aparencia}>
            <Text style={s.linhaTexto}>{modoEscuro ? '🌙' : '☀️'} Aparência</Text>
            <Opcoes
              opcoes={[
                { valor: 'auto' as Aparencia, rotulo: 'Automático' },
                { valor: 'claro' as Aparencia, rotulo: 'Claro' },
                { valor: 'escuro' as Aparencia, rotulo: 'Escuro' },
              ]}
              valor={aparenciaEscolhida()}
              onMudar={(v) => v !== aparenciaEscolhida() && mudarAparencia(v)}
            />
          </View>
        )}
      </Cartao>

      <View style={s.rodape}>
        <Text style={s.suavePequeno}>Conta: {sessao?.user.email}</Text>
        <Pressable onPress={sair} accessibilityRole="button">
          <Text style={s.sair}>Sair</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// Uma linha do cartão "Mais", ex.: "📲 Instalar no celular  →".
function LinhaMais({ emoji, texto, onPress }: { emoji: string; texto: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={s.linha}>
      <Text style={s.linhaTexto}>
        {emoji} {texto}
      </Text>
      <Text style={s.link}>→</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  linhaTexto: { fontSize: 15, color: cores.texto, fontWeight: '600' },
  aparencia: { gap: 10, paddingTop: 12 },
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tela: { padding: 16, gap: 16, maxWidth: 1000, width: '100%', alignSelf: 'center' },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  numero: { flexBasis: 150, flexGrow: 1, borderRadius: raio, padding: 14, gap: 4 },
  numeroRotulo: { fontSize: 13, color: cores.textoSuave },
  numeroValor: { fontSize: 22, fontWeight: '800', color: cores.texto },
  jornada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: cores.cartao,
    borderRadius: raio,
    borderWidth: 1,
    borderColor: cores.amareloForte,
    padding: 14,
  },
  jornadaTitulo: { fontSize: 17, fontWeight: '700', color: cores.texto },
  duasColunas: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  coluna: { flexBasis: 320, flexGrow: 1 },
  suave: { fontSize: 14, color: cores.textoSuave, lineHeight: 20 },
  suavePequeno: { fontSize: 12, color: cores.textoSuave },
  etiqueta: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  repertorio: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  legenda: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bolinha: { width: 10, height: 10, borderRadius: 5 },
  legendaNome: { flex: 1, fontSize: 14, color: cores.texto },
  legendaPct: { fontSize: 14, fontWeight: '700', color: cores.texto },
  ultimo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  posicao: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.lilas,
  },
  posicaoTexto: { fontSize: 12, fontWeight: '700', color: cores.lilasForte },
  ultimoTitulo: { flex: 1, fontSize: 15, color: cores.texto },
  sugestao: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 12, marginBottom: 8 },
  sugestaoTitulo: { flex: 1, fontSize: 15, color: cores.texto },
  salvar: { fontSize: 14, fontWeight: '700' },
  link: { color: cores.lilasForte, fontSize: 15, fontWeight: '600' },
  registro: { borderLeftWidth: 3, paddingLeft: 10, marginBottom: 12, gap: 2 },
  registroTexto: { fontSize: 15, color: cores.texto },
  rodape: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  sair: { color: cores.rosaForte, fontSize: 15, fontWeight: '600' },
});
