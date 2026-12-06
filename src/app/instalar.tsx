// Como colocar o Nerd Out na tela de início do celular, com ícone, abrindo em tela cheia.
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Titulo } from '../components/ui';
import { aoMudarInstalacao, estaInstalado, instalarAgora, podeInstalarDireto, qualAparelho } from '../lib/instalar';
import { cores } from '../lib/tema';

function Passo({ numero, children }: { numero: number; children: React.ReactNode }) {
  return (
    <View style={s.passo}>
      <View style={s.numero}>
        <Text style={s.numeroTexto}>{numero}</Text>
      </View>
      <Text style={s.passoTexto}>{children}</Text>
    </View>
  );
}

export default function Instalar() {
  const aparelho = qualAparelho();
  const [direto, setDireto] = useState(podeInstalarDireto());
  const [instalado, setInstalado] = useState(estaInstalado());
  useEffect(
    () =>
      aoMudarInstalacao(() => {
        setDireto(podeInstalarDireto());
        setInstalado(estaInstalado());
      }),
    [],
  );

  if (instalado) {
    return (
      <View style={s.tela}>
        <Cartao>
          <Titulo>Tudo certo! 🎉</Titulo>
          <Text style={s.texto}>O Nerd Out já está instalado e aberto como app.</Text>
        </Cartao>
      </View>
    );
  }

  const iphone = (
    <Cartao>
      <Titulo>📱 No iPhone (Safari)</Titulo>
      <Passo numero={1}>Abra este site no Safari: calisants.github.io/nerd-out</Passo>
      <Passo numero={2}>Toque no botão Compartilhar (o quadrado com uma seta para cima), embaixo da tela.</Passo>
      <Passo numero={3}>Role a lista e toque em “Adicionar à Tela de Início”.</Passo>
      <Passo numero={4}>Toque em “Adicionar”. O ícone do Nerd Out aparece junto com seus apps.</Passo>
    </Cartao>
  );
  const android = (
    <Cartao>
      <Titulo>🤖 No Android (Chrome)</Titulo>
      {direto ? (
        <View style={{ gap: 8 }}>
          <Text style={s.texto}>Seu celular deixa instalar direto. Toque no botão:</Text>
          <Botao texto="Instalar o Nerd Out" onPress={() => instalarAgora()} />
        </View>
      ) : (
        <>
          <Passo numero={1}>Abra este site no Chrome: calisants.github.io/nerd-out</Passo>
          <Passo numero={2}>Toque nos três pontinhos (⋮), no canto de cima.</Passo>
          <Passo numero={3}>Toque em “Instalar app” ou “Adicionar à tela inicial”.</Passo>
          <Passo numero={4}>Confirme. O ícone do Nerd Out aparece junto com seus apps.</Passo>
        </>
      )}
    </Cartao>
  );

  return (
    <ScrollView contentContainerStyle={s.tela}>
      <Text style={s.intro}>
        Instalando, o Nerd Out ganha um ícone na tela do celular e abre em tela cheia, sem a barra do navegador. Seus
        dados continuam os mesmos, porque ficam na sua conta.
      </Text>
      {aparelho === 'android' ? (
        <>
          {android}
          {iphone}
        </>
      ) : (
        <>
          {iphone}
          {android}
        </>
      )}
      {aparelho === 'computador' && direto && (
        <Cartao>
          <Titulo>💻 Neste computador</Titulo>
          <Botao texto="Instalar o Nerd Out" onPress={() => instalarAgora()} />
        </Cartao>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  intro: { fontSize: 15, color: cores.texto, lineHeight: 22 },
  texto: { fontSize: 15, color: cores.texto, lineHeight: 21 },
  passo: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 10 },
  numero: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: cores.lilas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroTexto: { fontSize: 13, fontWeight: '700', color: cores.lilasForte },
  passoTexto: { flex: 1, fontSize: 15, color: cores.texto, lineHeight: 21 },
});
