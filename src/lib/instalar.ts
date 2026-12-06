// Instalar o site como app no celular (ícone na tela de início, abre em tela cheia).
// Só faz algo no navegador; no app nativo, nada aqui é usado.
import { Platform } from 'react-native';

const naWeb = Platform.OS === 'web' && typeof window !== 'undefined';

// No Android (Chrome), o navegador avisa quando dá para instalar. Guardamos esse aviso
// para mostrar o nosso próprio botão "Instalar".
type AvisoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let avisoGuardado: AvisoInstalar | null = null;
const ouvintes = new Set<() => void>();

if (naWeb) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    avisoGuardado = e as AvisoInstalar;
    ouvintes.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    avisoGuardado = null;
    ouvintes.forEach((f) => f());
  });
  // Service worker: deixa o app abrir sem internet.
  if ('serviceWorker' in navigator) {
    const registrar = () =>
      navigator.serviceWorker.register('/nerd-out/sw.js', { scope: '/nerd-out/' }).catch(() => {});
    if (document.readyState === 'complete') registrar();
    else window.addEventListener('load', registrar);
  }
}

export function podeInstalarDireto() {
  return !!avisoGuardado;
}

export function aoMudarInstalacao(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

// Abre a janela do Android "Instalar app?". Devolve true se a pessoa aceitou.
export async function instalarAgora() {
  if (!avisoGuardado) return false;
  await avisoGuardado.prompt();
  const { outcome } = await avisoGuardado.userChoice;
  avisoGuardado = null;
  ouvintes.forEach((f) => f());
  return outcome === 'accepted';
}

// Já está aberto como app instalado (tela cheia)?
export function estaInstalado() {
  if (!naWeb) return true;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export type Aparelho = 'iphone' | 'android' | 'computador';
export function qualAparelho(): Aparelho {
  if (!naWeb) return 'computador';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iphone';
  if (/Android/i.test(ua)) return 'android';
  return 'computador';
}
