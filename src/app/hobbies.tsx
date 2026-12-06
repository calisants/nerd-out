// Escolher quais hobbies acompanhar. As sugestões e a roleta usam só os escolhidos.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Botao } from '../components/ui';
import { useDados } from '../lib/dados';
import { HOBBIES } from '../lib/hobbies';
import { cores, raio } from '../lib/tema';
import { voltar } from '../lib/navegacao';

export default function EscolherHobbies() {
  const { hobbies, definirHobbies } = useDados();
  const [escolhidos, setEscolhidos] = useState<string[]>(hobbies);

  function alternar(id: string) {
    setEscolhidos((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
  }

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.intro}>Toque para escolher os assuntos que você quer explorar. Dá para mudar quando quiser.</Text>
      <View style={s.grade}>
        {HOBBIES.map((h) => {
          const ativo = escolhidos.includes(h.id);
          return (
            <Pressable
              key={h.id}
              onPress={() => alternar(h.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ativo }}
              style={[
                s.hobby,
                { backgroundColor: ativo ? h.cor : cores.cartao, borderColor: ativo ? h.corForte : cores.borda },
              ]}
            >
              <Text style={{ fontSize: 30 }}>{h.emoji}</Text>
              <Text style={s.nome}>{h.nome}</Text>
              <Text style={[s.marca, { color: ativo ? h.corForte : cores.textoSuave }]}>
                {ativo ? '✓ Escolhido' : 'Escolher'}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Botao
        texto={escolhidos.length ? `Salvar (${escolhidos.length})` : 'Escolha pelo menos 1'}
        desativado={!escolhidos.length}
        onPress={() => {
          // Mantém a ordem do catálogo, para a roleta ficar sempre igual.
          definirHobbies(HOBBIES.map((h) => h.id).filter((id) => escolhidos.includes(id)));
          voltar('/');
        }}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  intro: { fontSize: 15, color: cores.textoSuave, lineHeight: 21 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  hobby: {
    flexBasis: '46%',
    flexGrow: 1,
    borderRadius: raio,
    borderWidth: 2,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  nome: { fontSize: 16, fontWeight: '700', color: cores.texto, textAlign: 'center' },
  marca: { fontSize: 13, fontWeight: '600' },
});
