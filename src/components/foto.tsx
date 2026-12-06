// Mostrar e escolher a foto de um registro.
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { escolherFoto, useEnderecoDaFoto } from '../lib/fotos';
import { cores, raio } from '../lib/tema';

// Foto grande. "caminho" = foto já na nuvem; "uriLocal" = foto recém-escolhida, ainda no aparelho.
export function Foto({ caminho, uriLocal, altura = 220 }: { caminho?: string; uriLocal?: string; altura?: number }) {
  const url = useEnderecoDaFoto(uriLocal ? undefined : caminho);
  const fonte = uriLocal ?? url;
  return (
    <View style={[s.moldura, { height: altura }]}>
      {fonte ? (
        <Image source={{ uri: fonte }} style={s.imagem} resizeMode="cover" accessibilityLabel="Foto do registro" />
      ) : (
        <ActivityIndicator color={cores.lilasForte} />
      )}
    </View>
  );
}

// Miniatura quadrada (ex.: na estante).
export function FotoMiniatura({ caminho, largura = 52 }: { caminho: string; largura?: number }) {
  const url = useEnderecoDaFoto(caminho);
  return (
    <View style={[s.miniatura, { width: largura, height: Math.round(largura * 1.5) }]}>
      {url ? <Image source={{ uri: url }} style={s.imagem} resizeMode="cover" /> : null}
    </View>
  );
}

// Botões "📷 Adicionar foto" / "Trocar foto" / "Tirar foto", para o formulário do "Já fiz".
export function EscolherFoto({
  uriLocal,
  onMudar,
}: {
  uriLocal: string | null;
  onMudar: (uri: string | null) => void;
}) {
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function escolher() {
    setAbrindo(true);
    setErro(null);
    try {
      const uri = await escolherFoto();
      if (uri) onMudar(uri);
    } catch {
      setErro('Não consegui abrir essa foto. Tente outra.');
    }
    setAbrindo(false);
  }

  return (
    <View style={{ gap: 8 }}>
      {uriLocal && <Foto uriLocal={uriLocal} altura={180} />}
      <View style={s.botoes}>
        <Pressable onPress={escolher} accessibilityRole="button" style={s.botao} disabled={abrindo}>
          <Text style={s.botaoTexto}>{abrindo ? 'Abrindo…' : uriLocal ? 'Trocar foto' : '📷 Adicionar foto'}</Text>
        </Pressable>
        {uriLocal && (
          <Pressable onPress={() => onMudar(null)} accessibilityRole="button" style={s.botao}>
            <Text style={[s.botaoTexto, { color: cores.rosaForte }]}>Tirar foto</Text>
          </Pressable>
        )}
      </View>
      {erro && <Text style={s.erro}>{erro}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  moldura: {
    width: '100%',
    borderRadius: raio,
    overflow: 'hidden',
    backgroundColor: cores.lilas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagem: { width: '100%', height: '100%' },
  miniatura: { borderRadius: 6, overflow: 'hidden', backgroundColor: cores.lilas },
  botoes: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  botao: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  botaoTexto: { fontSize: 14, fontWeight: '600', color: cores.lilasForte },
  erro: { fontSize: 13, color: cores.rosaForte },
});
