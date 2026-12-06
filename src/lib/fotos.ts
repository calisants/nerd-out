// Fotos dos registros (ex.: o prato que você cozinhou, o desenho, a capa do livro).
// A foto é diminuída no aparelho (no máximo 1280 px, JPEG) e enviada para uma pasta
// privada no Supabase Storage: "nerdout-fotos/<id da conta>/<arquivo>.jpg".
// Só a própria conta consegue ver as suas fotos (regras no banco de dados).
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';

import { supabase } from './supabase';

const BUCKET = 'nerdout-fotos';

// Abre a galeria (ou o seletor de arquivos, no computador). Devolve o endereço local
// da foto já diminuída, ou null se a pessoa desistiu.
export async function escolherFoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (r.canceled || !r.assets?.length) return null;
  const asset = r.assets[0];
  const contexto = ImageManipulator.manipulate(asset.uri);
  if (asset.width > 1280 || asset.height > 1280) {
    contexto.resize(asset.width >= asset.height ? { width: 1280 } : { height: 1280 });
  }
  const imagem = await contexto.renderAsync();
  const salva = await imagem.saveAsync({ compress: 0.75, format: SaveFormat.JPEG });
  return salva.uri;
}

// Envia a foto para a nuvem e devolve o caminho dela (vai em tema.detalhes.foto).
export async function enviarFoto(usuarioId: string, uriLocal: string): Promise<string> {
  const resposta = await fetch(uriLocal);
  const dados = await resposta.arrayBuffer();
  const caminho = `${usuarioId}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(caminho, dados, { contentType: 'image/jpeg' });
  if (error) throw error;
  return caminho;
}

export async function apagarFoto(caminho: string) {
  await supabase.storage.from(BUCKET).remove([caminho]);
}

// Endereço temporário (1 hora) para mostrar uma foto privada. Guardado para não pedir de novo.
const enderecos = new Map<string, { url: string; vale: number }>();

export function useEnderecoDaFoto(caminho?: string) {
  const [obtido, setObtido] = useState<{ caminho: string; url: string } | null>(null);
  useEffect(() => {
    if (!caminho) return;
    const g = enderecos.get(caminho);
    if (g && g.vale > Date.now()) return;
    let cancelado = false;
    supabase.storage
      .from(BUCKET)
      .createSignedUrl(caminho, 3600)
      .then(({ data }) => {
        if (!data || cancelado) return;
        enderecos.set(caminho, { url: data.signedUrl, vale: Date.now() + 50 * 60 * 1000 });
        setObtido({ caminho, url: data.signedUrl });
      });
    return () => {
      cancelado = true;
    };
  }, [caminho]);
  if (!caminho) return null;
  return obtido?.caminho === caminho ? obtido.url : (enderecos.get(caminho)?.url ?? null);
}

export function mensagemDeErroDaFoto(e: unknown) {
  const msg = String((e as { message?: string })?.message ?? e);
  if (/fetch|network|load failed/i.test(msg)) return 'Sem internet: a foto não foi enviada. Tente de novo depois.';
  if (/size|large|maximum/i.test(msg)) return 'Essa foto é grande demais. Tente outra.';
  return 'Não consegui enviar a foto: ' + msg;
}
