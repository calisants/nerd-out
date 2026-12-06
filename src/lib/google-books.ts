// Busca livros pelo título ou autor.
// 1º tenta o Google Books. Se ele falhar (ex.: limite de buscas do dia esgotado),
// tenta a Open Library, que também é gratuita e não precisa de cadastro.
export type ResultadoBusca = {
  titulo: string;
  autor: string;
  capaUrl?: string;
  totalPaginas?: number;
  genero?: string;
};

// Opcional: uma chave própria do Google Books deixa a busca mais estável.
// Coloque num arquivo .env assim: EXPO_PUBLIC_GOOGLE_BOOKS_KEY=sua-chave
const CHAVE_GOOGLE = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_KEY;

async function buscarNoGoogle(q: string): Promise<ResultadoBusca[]> {
  let url =
    'https://www.googleapis.com/books/v1/volumes?maxResults=10&printType=books&q=' + encodeURIComponent(q);
  if (CHAVE_GOOGLE) url += '&key=' + CHAVE_GOOGLE;
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error('Google Books respondeu ' + resposta.status);
  const dados = await resposta.json();
  const itens: any[] = dados.items ?? [];
  return itens.map((item) => {
    const info = item.volumeInfo ?? {};
    const capa: string | undefined = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
    return {
      titulo: info.title ?? 'Sem título',
      autor: (info.authors ?? []).join(', ') || 'Autor desconhecido',
      // O Google devolve capas com http; trocamos para https para funcionar no site e no iPhone.
      capaUrl: capa?.replace('http://', 'https://'),
      totalPaginas: info.pageCount || undefined,
      genero: info.categories?.[0],
    };
  });
}

async function buscarNaOpenLibrary(q: string): Promise<ResultadoBusca[]> {
  const url =
    'https://openlibrary.org/search.json?limit=10&fields=title,author_name,cover_i,number_of_pages_median,subject&q=' +
    encodeURIComponent(q);
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error('Open Library respondeu ' + resposta.status);
  const dados = await resposta.json();
  const docs: any[] = dados.docs ?? [];
  return docs.map((d) => ({
    titulo: d.title ?? 'Sem título',
    autor: (d.author_name ?? []).join(', ') || 'Autor desconhecido',
    capaUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : undefined,
    totalPaginas: d.number_of_pages_median || undefined,
    genero: d.subject?.[0],
  }));
}

export async function buscarLivros(termo: string): Promise<ResultadoBusca[]> {
  const q = termo.trim();
  if (!q) return [];
  try {
    return await buscarNoGoogle(q);
  } catch {
    try {
      return await buscarNaOpenLibrary(q);
    } catch {
      throw new Error('Não consegui buscar agora. Você pode adicionar o livro à mão logo abaixo.');
    }
  }
}
