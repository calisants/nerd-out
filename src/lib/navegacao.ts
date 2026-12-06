import { router } from 'expo-router';

// Volta para a tela anterior. Se não houver tela anterior (ex.: a página foi aberta
// direto pelo link ou recarregada no navegador), vai para a tela indicada.
export function voltar(senaoPara: Parameters<typeof router.replace>[0] = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(senaoPara);
}
