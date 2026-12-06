import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';

import { cores } from '../../lib/tema';

function Icone({ emoji }: { emoji: string }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>;
}

export default function LayoutAbas() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: cores.lilasForte,
        tabBarInactiveTintColor: cores.textoSuave,
        headerStyle: { backgroundColor: cores.fundo },
        headerTitleStyle: { color: cores.texto, fontWeight: '700' },
        sceneStyle: { backgroundColor: cores.fundo },
        tabBarStyle: { backgroundColor: cores.cartao, borderTopColor: cores.borda },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', headerTitle: 'Nerd Out', tabBarIcon: () => <Icone emoji="🏠" /> }}
      />
      <Tabs.Screen
        name="explorar"
        options={{ title: 'Explorar', headerTitle: 'Sugestões para explorar', tabBarIcon: () => <Icone emoji="🧭" /> }}
      />
      <Tabs.Screen
        name="temas"
        options={{ title: 'Temas', headerTitle: 'Meus temas', tabBarIcon: () => <Icone emoji="🗂️" /> }}
      />
      <Tabs.Screen
        name="estante"
        options={{ title: 'Livros', headerTitle: 'Minha estante', tabBarIcon: () => <Icone emoji="📚" /> }}
      />
      <Tabs.Screen
        name="roleta"
        options={{ title: 'Roleta', headerTitle: 'Roleta', tabBarIcon: () => <Icone emoji="🎡" /> }}
      />
    </Tabs>
  );
}
