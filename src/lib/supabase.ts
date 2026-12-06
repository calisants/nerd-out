// Conexão com o Supabase (login + banco de dados na nuvem).
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Quem abriu o link de "Esqueci minha senha" chega com "type=recovery" no endereço.
// Guardamos isso antes de o Supabase limpar o endereço, para mostrar a tela de nova senha.
export const veioDoLinkDeSenha =
  Platform.OS === 'web' && typeof window !== 'undefined' && /type=recovery/.test(window.location.hash);

const url = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const chave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(url, chave, {
  auth: {
    // No celular, a sessão fica guardada no AsyncStorage; no site, o Supabase usa o navegador.
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
    lock: processLock,
  },
});

// No celular, só renova o login enquanto o app está aberto na tela.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
