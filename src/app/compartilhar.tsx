// Compartilhar conquistas com amigas (ex.: a irmã).
// Passo a passo: 1) escreva seu nome; 2) ligue "compartilhar"; 3) mande seu código ou digite o dela;
// 4) a outra pessoa aceita. Ninguém vê títulos, anotações ou fotos: só conquistas e números.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Opcoes } from '../components/avaliacao';
import { Botao, BotaoApagar, Cartao, Titulo } from '../components/ui';
import {
  aceitarConvite,
  Amiga,
  Amizade,
  avisarQueCompartilha,
  carregarMeuPerfil,
  convidar,
  desfazer,
  listarAmigas,
  listarAmizades,
  MeuPerfil,
  montarResumo,
  salvarMeuPerfil,
} from '../lib/amigas';
import { useDados } from '../lib/dados';
import { cores } from '../lib/tema';

export default function Compartilhar() {
  const dados = useDados();
  const eu = dados.sessao?.user.id;
  const [perfil, setPerfil] = useState<MeuPerfil | null>(null);
  const [nome, setNome] = useState('');
  const [amizades, setAmizades] = useState<Amizade[]>([]);
  const [amigas, setAmigas] = useState<Amiga[]>([]);
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const recarregar = useCallback(async () => {
    if (!eu) return;
    try {
      const [p, lista] = await Promise.all([carregarMeuPerfil(eu), listarAmizades()]);
      setPerfil(p);
      setNome((atual) => atual || p.nome);
      avisarQueCompartilha(p.compartilhar);
      setAmizades(lista);
      const ids = lista.filter((a) => a.aceita).map((a) => (a.de === eu ? a.para : a.de));
      setAmigas(await listarAmigas(ids));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [eu]);

  useEffect(() => {
    // Carrega da nuvem ao abrir a tela.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recarregar();
  }, [recarregar]);

  async function fazer(acao: () => Promise<unknown>, sucesso?: string) {
    setErro(null);
    setAviso(null);
    setOcupado(true);
    try {
      await acao();
      if (sucesso) setAviso(sucesso);
      await recarregar();
    } catch (e) {
      setErro((e as Error).message);
    }
    setOcupado(false);
  }

  if (!perfil || !eu) {
    return (
      <View style={s.carregando}>
        {erro ? <Text style={s.erro}>{erro}</Text> : <ActivityIndicator color={cores.lilasForte} size="large" />}
      </View>
    );
  }

  const recebidos = amizades.filter((a) => !a.aceita && a.para === eu);
  const enviados = amizades.filter((a) => !a.aceita && a.de === eu);
  const aceitas = amizades.filter((a) => a.aceita);
  const temNome = !!perfil.nome.trim();

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Text style={s.intro}>
        Mostre suas conquistas e números para quem você escolher, como sua irmã. Títulos, anotações, descobertas e fotos
        nunca são compartilhados.
      </Text>

      <Cartao>
        <Titulo>1. Seu nome</Titulo>
        <Text style={s.suave}>É assim que suas amigas vão ver você.</Text>
        <View style={s.linha}>
          <TextInput
            style={s.campo}
            value={nome}
            onChangeText={setNome}
            placeholder="Ex.: Camila"
            placeholderTextColor={cores.textoSuave}
            maxLength={40}
          />
          <Botao
            texto="Salvar"
            desativado={ocupado || !nome.trim() || nome.trim() === perfil.nome}
            onPress={() => fazer(() => salvarMeuPerfil(eu, { nome: nome.trim() }), 'Nome salvo!')}
          />
        </View>
      </Cartao>

      <Cartao>
        <Titulo>2. Compartilhar minhas conquistas?</Titulo>
        <Text style={[s.suave, { marginBottom: 10 }]}>
          Suas amigas veem: as conquistas que você ganhou, quantas coisas fez em cada hobby (ex.: “12 livros”) e sua
          sequência de dias.
        </Text>
        <Opcoes
          opcoes={[
            { valor: 'sim', rotulo: '👭 Sim, compartilhar' },
            { valor: 'nao', rotulo: '🔒 Não' },
          ]}
          valor={perfil.compartilhar ? 'sim' : 'nao'}
          onMudar={(v) =>
            fazer(() =>
              salvarMeuPerfil(eu, {
                compartilhar: v === 'sim',
                // Ao ligar, já envia o resumo; ao desligar, apaga o resumo da nuvem.
                resumo: v === 'sim' ? montarResumo(dados) : {},
              }),
            )
          }
        />
      </Cartao>

      <Cartao>
        <Titulo>3. Convidar</Titulo>
        <Text style={s.suave}>Seu código (mande para sua irmã):</Text>
        <View style={s.linha}>
          <Text style={s.codigo} selectable>
            {perfil.codigo}
          </Text>
          {Platform.OS === 'web' && (
            <Botao
              texto="Copiar"
              variante="secundario"
              onPress={() =>
                navigator.clipboard
                  .writeText(perfil.codigo)
                  .then(() => setAviso('Código copiado!'))
                  .catch(() => setErro('Não consegui copiar. Copie o código à mão.'))
              }
            />
          )}
        </View>
        <Text style={[s.suave, { marginTop: 12 }]}>Ou digite o código dela:</Text>
        <View style={s.linha}>
          <TextInput
            style={[s.campo, s.campoCodigo]}
            value={codigo}
            onChangeText={(t) => setCodigo(t.toUpperCase())}
            placeholder="Ex.: K7P2M9QX"
            placeholderTextColor={cores.textoSuave}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={8}
          />
          <Botao
            texto="Convidar"
            desativado={ocupado || codigo.trim().length !== 8 || !temNome}
            onPress={() =>
              fazer(async () => {
                const quem = await convidar(codigo);
                setCodigo('');
                setAviso(`Convite enviado para ${quem}! Quando ela aceitar, vocês veem as conquistas uma da outra.`);
              })
            }
          />
        </View>
        {!temNome && <Text style={s.suave}>Salve seu nome (passo 1) antes de convidar.</Text>}
      </Cartao>

      {erro && <Text style={s.erro}>{erro}</Text>}
      {aviso && <Text style={s.aviso}>{aviso}</Text>}

      {recebidos.length > 0 && (
        <Cartao>
          <Titulo>Convites para você</Titulo>
          {recebidos.map((a) => (
            <View key={a.id} style={s.convite}>
              <Text style={s.conviteNome}>{a.nome_de || 'Alguém'} quer compartilhar conquistas com você</Text>
              <View style={s.linha}>
                <Botao texto="Aceitar" desativado={ocupado} onPress={() => fazer(() => aceitarConvite(a.id))} />
                <Botao
                  texto="Recusar"
                  variante="secundario"
                  desativado={ocupado}
                  onPress={() => fazer(() => desfazer(a.id))}
                />
              </View>
            </View>
          ))}
        </Cartao>
      )}

      {enviados.length > 0 && (
        <Cartao>
          <Titulo>Convites enviados</Titulo>
          {enviados.map((a) => (
            <View key={a.id} style={s.enviado}>
              <Text style={s.texto}>⏳ {a.nome_para || 'Amiga'}: esperando aceitar</Text>
              <Pressable onPress={() => fazer(() => desfazer(a.id))} accessibilityRole="button" hitSlop={8}>
                <Text style={s.cancelar}>Cancelar</Text>
              </Pressable>
            </View>
          ))}
        </Cartao>
      )}

      <Cartao>
        <Titulo>Minhas amigas ({aceitas.length})</Titulo>
        {aceitas.length === 0 && <Text style={s.suave}>Ainda ninguém. Convide pelo código acima.</Text>}
        {aceitas.map((a) => {
          const idDela = a.de === eu ? a.para : a.de;
          const nomeDela = a.de === eu ? a.nome_para : a.nome_de;
          const amiga = amigas.find((x) => x.user_id === idDela);
          const r = amiga?.resumo;
          return (
            <View key={a.id} style={s.amiga}>
              <Text style={s.amigaNome}>{amiga?.nome || nomeDela || 'Amiga'}</Text>
              {!amiga ? (
                <Text style={s.suave}>Ainda não ligou o compartilhar.</Text>
              ) : (
                <>
                  <Text style={s.texto}>
                    🏆 {r?.total ?? 0} {r?.total === 1 ? 'coisa feita' : 'coisas feitas'}
                    {r?.sequencia ? `  ·  🔥 ${r.sequencia} ${r.sequencia === 1 ? 'dia' : 'dias'} seguidos` : ''}
                  </Text>
                  {!!r?.porHobby?.length && (
                    <Text style={s.suave}>{r.porHobby.map((p) => `${p.emoji} ${p.texto}`).join('   ')}</Text>
                  )}
                  {!!r?.conquistas?.length && (
                    <Text style={s.emojis} accessibilityLabel={r.conquistas.map((c) => c.titulo).join(', ')}>
                      {r.conquistas.map((c) => c.emoji).join(' ')}
                    </Text>
                  )}
                </>
              )}
              <View style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                <BotaoApagar texto="Desfazer amizade" onApagar={() => fazer(() => desfazer(a.id))} />
              </View>
            </View>
          );
        })}
      </Cartao>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  intro: { fontSize: 15, color: cores.texto, lineHeight: 22 },
  suave: { fontSize: 14, color: cores.textoSuave, lineHeight: 20 },
  texto: { fontSize: 15, color: cores.texto },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  campo: {
    flex: 1,
    minWidth: 140,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: cores.texto,
    backgroundColor: cores.cartao,
  },
  campoCodigo: { letterSpacing: 2, fontWeight: '700' },
  codigo: { flex: 1, fontSize: 26, fontWeight: '800', letterSpacing: 3, color: cores.lilasForte },
  erro: { fontSize: 14, color: cores.rosaForte, fontWeight: '600' },
  aviso: { fontSize: 14, color: cores.verdeForte, fontWeight: '600' },
  convite: { gap: 4, paddingVertical: 8 },
  conviteNome: { fontSize: 15, fontWeight: '600', color: cores.texto },
  enviado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  cancelar: { fontSize: 14, color: cores.rosaForte, fontWeight: '600' },
  amiga: { gap: 4, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: cores.borda },
  amigaNome: { fontSize: 17, fontWeight: '700', color: cores.texto },
  emojis: { fontSize: 24, lineHeight: 34 },
});
