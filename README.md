# Nerd Out

Diário de hobbies para trocar o tempo de rede social por coisas que você gosta.
Primeiro hobby: **leitura**. Funciona no navegador, no iPhone e no Android (feito com Expo).

## Telas

1. **Início**: 4 cartões (lidos este ano, lendo agora, sequência de dias, gênero favorito), livros em leitura e últimas anotações.
2. **Minha estante**: livros em "Quero ler", "Lendo" e "Lido".
3. **Página do livro**: capa, progresso por página, mudar status e anotações.
4. **Nova anotação**: reflexão ou citação, com página e data automática.
5. **Roleta de desafios**: sorteia um desafio curto de leitura.

Para adicionar um livro, digite o título: o app busca capa e autor no Google Books
(e, se ele falhar, na Open Library). Também dá para adicionar à mão.

## Como rodar no seu computador

Precisa ter o [Node.js](https://nodejs.org) instalado.

```bash
npm install
npm run web      # abre no navegador
npm start        # mostra um QR code: abra com o app Expo Go no celular
```

## Onde ficam os dados

Por enquanto, tudo fica salvo no próprio aparelho (no site, no navegador).
Toda a leitura e escrita de dados está em `src/lib/dados.tsx`. O próximo passo é ligar
login e nuvem (Supabase) ali, para o que você anota no celular aparecer no computador.

## Estrutura

```
src/app/            telas (cada arquivo é uma tela)
  (abas)/           Início, Estante e Roleta (barra de baixo)
  livro/            adicionar livro, página do livro, nova anotação
src/components/     peças visuais reaproveitadas
src/lib/            dados, cores, busca de livros, desafios
```
