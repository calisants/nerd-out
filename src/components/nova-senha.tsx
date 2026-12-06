// Tela de criar uma senha nova. Aparece depois de abrir o link de "Esqueci minha senha".
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useDados } from '../lib/dados';
import { cores, raio } from '../lib/tema';
import { Botao } from './ui';

export function NovaSenha() {
  const { definirNovaSenha } = useDados();
  const [senha, setSenha] = useState('');
  const [repetir, setRepetir] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const iguais = senha === repetir;
  const pronto = senha.length >= 6 && iguais && !enviando;

  async function salvar() {
    setEnviando(true);
    setErro(null);
    const e = await definirNovaSenha(senha);
    if (e) setErro(e);
    setEnviando(false);
  }

  return (
    <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Criar senha nova</Text>
      <View style={s.cartao}>
        <Text style={s.rotulo}>Senha nova</Text>
        <TextInput
          style={s.campo}
          value={senha}
          onChangeText={setSenha}
          placeholder="Pelo menos 6 caracteres"
          placeholderTextColor={cores.textoSuave}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Text style={s.rotulo}>Repita a senha nova</Text>
        <TextInput
          style={s.campo}
          value={repetir}
          onChangeText={setRepetir}
          placeholder="Igual à de cima"
          placeholderTextColor={cores.textoSuave}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={() => pronto && salvar()}
        />
        {!iguais && repetir.length > 0 && <Text style={s.erro}>As duas senhas estão diferentes.</Text>}
        {erro && <Text style={s.erro}>{erro}</Text>}
        <Botao texto={enviando ? 'Um momento…' : 'Salvar senha nova'} onPress={salvar} desativado={!pronto} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  titulo: { fontSize: 26, fontWeight: '800', color: cores.texto, textAlign: 'center' },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  rotulo: { fontSize: 14, color: cores.textoSuave, marginTop: 4 },
  campo: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  erro: { color: cores.rosaForte, fontSize: 14 },
});
