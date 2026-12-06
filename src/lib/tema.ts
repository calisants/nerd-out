// Cores do app, em dois jeitos: claro (pastel, inspirado na tela de referência) e escuro.
// As cores "Forte" têm contraste de leitura de pelo menos 4,5 (recomendação de acessibilidade)
// contra o fundo do cartão e contra o fundo clarinho da mesma cor.
//
// Como o escuro funciona: a escolha fica guardada no navegador ("nerd-out:aparencia").
// As cores são escolhidas quando o app abre; ao trocar, a página recarrega com as cores novas.
import { Appearance, Platform } from 'react-native';

const claro = {
  fundo: '#F7F5FB',
  cartao: '#FFFFFF',
  texto: '#1F1B2E',
  textoSuave: '#6B6680',
  textoNoBotao: '#FFFFFF', // texto em cima de um fundo "Forte", ex.: botão principal
  borda: '#E7E3F0',
  lilas: '#E9E1FB',
  lilasForte: '#6E49D8',
  rosa: '#FBE1EA',
  rosaForte: '#C02A53',
  verde: '#DDF3E4',
  verdeForte: '#2E764D',
  amarelo: '#FBF1D3',
  amareloForte: '#886613',
  azul: '#DDEBFB',
  azulForte: '#2E69B1',
  laranja: '#FCE5D6',
  laranjaForte: '#A2511F',
  menta: '#D8F3F0',
  mentaForte: '#22756C',
  vinho: '#F3DDE6',
  vinhoForte: '#9F456A',
  indigo: '#E3E6F8',
  indigoForte: '#4F5BB8',
};

const escuro: typeof claro = {
  fundo: '#16141D',
  cartao: '#211E2B',
  texto: '#F1EEF8',
  textoSuave: '#B3ADC6',
  textoNoBotao: '#16141D',
  borda: '#38334A',
  lilas: '#281C4A',
  lilasForte: '#9779EC',
  rosa: '#4A1C29',
  rosaForte: '#E96C8F',
  verde: '#1D4930',
  verdeForte: '#4ECA84',
  amarelo: '#4A3D1C',
  amareloForte: '#EEB52A',
  azul: '#1C314A',
  azulForte: '#649DE2',
  laranja: '#4A2E1C',
  laranjaForte: '#E8864A',
  menta: '#1C4A45',
  mentaForte: '#42D7C7',
  vinho: '#471F2F',
  vinhoForte: '#D27A9E',
  indigo: '#1D2249',
  indigoForte: '#7F89D7',
};

export type Aparencia = 'auto' | 'claro' | 'escuro';
const CHAVE = 'nerd-out:aparencia';
const naWeb = Platform.OS === 'web' && typeof window !== 'undefined';

export function aparenciaEscolhida(): Aparencia {
  if (!naWeb) return 'auto';
  const v = window.localStorage?.getItem(CHAVE);
  return v === 'claro' || v === 'escuro' ? v : 'auto';
}

// "auto" segue o celular/computador (se ele estiver no modo escuro, o app também fica).
const escolha = aparenciaEscolhida();
export const modoEscuro = escolha === 'escuro' || (escolha === 'auto' && Appearance.getColorScheme() === 'dark');
export const cores = modoEscuro ? escuro : claro;

// Troca a aparência e recarrega a página para aplicar as cores novas.
export function mudarAparencia(nova: Aparencia) {
  if (!naWeb) return;
  window.localStorage.setItem(CHAVE, nova);
  window.location.reload();
}

// Pinta o fundo da página e a barra do navegador com a cor do tema (evita "piscar" branco).
if (naWeb) {
  document.documentElement.style.backgroundColor = cores.fundo;
  document.body.style.backgroundColor = cores.fundo;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cores.fundo);
  document.documentElement.style.colorScheme = modoEscuro ? 'dark' : 'light';
}

export const raio = 16;
