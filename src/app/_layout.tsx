import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProvedorDeDados } from '../lib/dados';
import { cores } from '../lib/tema';

export default function LayoutRaiz() {
  return (
    <ProvedorDeDados>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.lilasForte,
          headerTitleStyle: { color: cores.texto },
          contentStyle: { backgroundColor: cores.fundo },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen name="(abas)" options={{ headerShown: false }} />
        <Stack.Screen name="livro/novo" options={{ title: 'Adicionar livro', presentation: 'modal' }} />
        <Stack.Screen name="livro/[id]" options={{ title: 'Livro' }} />
        <Stack.Screen name="livro/anotacao" options={{ title: 'Nova anotação', presentation: 'modal' }} />
      </Stack>
    </ProvedorDeDados>
  );
}
