// Tela de entrar ou criar conta (e-mail + senha).
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao } from '../components/ui';
import { useDados } from '../lib/dados';
import { cores, raio } from '../lib/tema';

export default function Entrar() {
  const { entrar, criarConta, pedirNovaSenha } = useDados();
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function confirmar() {
    setEnviando(true);
    setErro(null);
    setAviso(null);
    if (modo === 'entrar') {
      const e = await entrar(email, senha);
      if (e) setErro(e);
    } else {
      const r = await criarConta(email, senha);
      if (r.erro) setErro(r.erro);
      else if (r.precisaConfirmar) {
        setAviso('Conta criada! Abra o e-mail de confirmação que acabou de chegar e depois volte aqui para entrar.');
        setModo('entrar');
      }
    }
    setEnviando(false);
  }

  async function esqueci() {
    setErro(null);
    setAviso(null);
    if (!email.includes('@')) {
      setErro('Escreva seu e-mail no campo acima e toque de novo em "Esqueci minha senha".');
      return;
    }
    setEnviando(true);
    const e = await pedirNovaSenha(email);
    setEnviando(false);
    if (e) setErro(e);
    else
      setAviso(
        'Pronto! Se esse e-mail tiver conta, chega um link para criar uma senha nova. Abra o link e escolha a senha.',
      );
  }

  const pronto = email.includes('@') && senha.length >= 6 && !enviando;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}>Nerd Out</Text>
        <Text style={s.subtitulo}>Seu diário de hobbies, no celular e no computador.</Text>

        <View style={s.cartao}>
          <View style={s.modos}>
            {(
              [
                ['entrar', 'Entrar'],
                ['criar', 'Criar conta'],
              ] as const
            ).map(([valor, nome]) => (
              <Pressable
                key={valor}
                accessibilityRole="tab"
                accessibilityState={{ selected: modo === valor }}
                onPress={() => {
                  setModo(valor);
                  setErro(null);
                }}
                style={[s.modo, modo === valor && s.modoAtivo]}
              >
                <Text style={[s.modoTexto, modo === valor && { fontWeight: '700', color: cores.texto }]}>{nome}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.rotulo}>E-mail</Text>
          <TextInput
            style={s.campo}
            value={email}
            onChangeText={setEmail}
            placeholder="voce@exemplo.com"
            placeholderTextColor={cores.textoSuave}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />

          <Text style={s.rotulo}>Senha</Text>
          <TextInput
            style={s.campo}
            value={senha}
            onChangeText={setSenha}
            placeholder={modo === 'criar' ? 'Pelo menos 6 caracteres' : 'Sua senha'}
            placeholderTextColor={cores.textoSuave}
            secureTextEntry
            autoComplete={modo === 'criar' ? 'new-password' : 'current-password'}
            textContentType={modo === 'criar' ? 'newPassword' : 'password'}
            onSubmitEditing={() => pronto && confirmar()}
          />

          {erro && <Text style={s.erro}>{erro}</Text>}
          {aviso && <Text style={s.aviso}>{aviso}</Text>}

          <Botao
            texto={enviando ? 'Um momento…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
            onPress={confirmar}
            desativado={!pronto}
          />
          {modo === 'entrar' && (
            <Pressable onPress={esqueci} accessibilityRole="button" style={s.esqueci} disabled={enviando}>
              <Text style={s.esqueciTexto}>Esqueci minha senha</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  tela: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 8,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  logo: { fontSize: 36, fontWeight: '800', color: cores.lilasForte, textAlign: 'center' },
  subtitulo: { fontSize: 16, color: cores.textoSuave, textAlign: 'center', marginBottom: 16 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  modos: { flexDirection: 'row', backgroundColor: cores.fundo, borderRadius: 999, padding: 4, marginBottom: 8 },
  modo: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  modoAtivo: { backgroundColor: cores.lilas },
  modoTexto: { color: cores.textoSuave, fontSize: 15 },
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
  aviso: { color: cores.verdeForte, fontSize: 14 },
  esqueci: { alignSelf: 'center', paddingVertical: 10 },
  esqueciTexto: { color: cores.lilasForte, fontSize: 15, fontWeight: '600' },
});
