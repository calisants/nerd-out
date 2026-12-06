import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NovaSenha } from '../components/nova-senha';
import { useManterResumoAtualizado } from '../lib/amigas';
import { ProvedorDeDados, useDados } from '../lib/dados';
import '../lib/instalar'; // registra o service worker e o aviso de instalar (só no site)
import { cores, modoEscuro } from '../lib/tema';

// Faixa que aparece no topo quando algo não foi salvo na nuvem.
function AvisoNuvem() {
  const { erroNuvem, limparErro } = useDados();
  if (!erroNuvem) return null;
  return (
    <SafeAreaView edges={['top']} style={s.aviso}>
      <Text style={s.avisoTexto}>{erroNuvem}</Text>
      <Pressable onPress={limparErro} accessibilityRole="button" accessibilityLabel="Fechar aviso">
        <Text style={s.avisoFechar}>✕</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function Navegacao() {
  const { sessao, verificandoLogin, trocandoSenha } = useDados();
  useManterResumoAtualizado();

  // Enquanto descobre se tem alguém logado, mostra só um "carregando".
  if (verificandoLogin) {
    return (
      <View style={s.carregando}>
        <ActivityIndicator color={cores.lilasForte} size="large" />
      </View>
    );
  }

  // Veio do link de "Esqueci minha senha": primeiro escolhe a senha nova.
  if (sessao && trocandoSenha) return <NovaSenha />;

  const logado = !!sessao;
  return (
    <>
      <AvisoNuvem />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.lilasForte,
          headerTitleStyle: { color: cores.texto },
          contentStyle: { backgroundColor: cores.fundo },
          headerBackTitle: 'Voltar',
          headerShadowVisible: false,
        }}
      >
        {/* Sem login: só a tela de entrar. Com login: o app todo. */}
        <Stack.Protected guard={!logado}>
          <Stack.Screen name="entrar" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={logado}>
          <Stack.Screen name="(abas)" options={{ headerShown: false }} />
          <Stack.Screen name="livro/novo" options={{ title: 'Adicionar livro', presentation: 'modal' }} />
          <Stack.Screen name="livro/[id]" options={{ title: 'Livro' }} />
          <Stack.Screen name="livro/anotacao" options={{ title: 'Nova anotação', presentation: 'modal' }} />
          <Stack.Screen name="tema/[id]" options={{ title: 'Tema' }} />
          <Stack.Screen name="tema/novo" options={{ title: 'Criar tema', presentation: 'modal' }} />
          <Stack.Screen name="tema/feito" options={{ title: 'Registrar o que já fiz', presentation: 'modal' }} />
          <Stack.Screen name="jornada" options={{ title: 'Minha jornada' }} />
          <Stack.Screen name="hobbies" options={{ title: 'Meus hobbies', presentation: 'modal' }} />
          <Stack.Screen name="instalar" options={{ title: 'Instalar no celular' }} />
          <Stack.Screen name="retrospectiva" options={{ title: 'Retrospectiva' }} />
          <Stack.Screen name="compartilhar" options={{ title: 'Compartilhar conquistas' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function LayoutRaiz() {
  return (
    <ProvedorDeDados>
      <StatusBar style={modoEscuro ? 'light' : 'dark'} />
      <Navegacao />
    </ProvedorDeDados>
  );
}

const s = StyleSheet.create({
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  aviso: {
    backgroundColor: cores.rosa,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  avisoTexto: { flex: 1, color: cores.texto, fontSize: 14 },
  avisoFechar: { color: cores.rosaForte, fontSize: 18, fontWeight: '700' },
});
