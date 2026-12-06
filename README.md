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

## Login e onde ficam os dados

Para usar, crie uma conta com e-mail e senha na primeira tela.
Os dados ficam no Supabase (projeto **Anaquim**, tabelas com o prefixo `nerdout_`),
então o que você anota no celular aparece no computador.

- Cada pessoa só enxerga os próprios livros e anotações (regras de segurança RLS).
- O endereço e a chave pública ficam no arquivo `.env`. A chave publishable foi feita para ficar no app.
- As tabelas estão descritas em `supabase/migrations/`.
- Se o aparelho tinha dados da primeira versão (sem login), eles são enviados para a conta no primeiro login.
- Toda a leitura e escrita de dados está em `src/lib/dados.tsx`.

## Estrutura

```
src/app/            telas (cada arquivo é uma tela)
  entrar.tsx        entrar / criar conta
  (abas)/           Início, Estante e Roleta (barra de baixo)
  livro/            adicionar livro, página do livro, nova anotação
src/components/     peças visuais reaproveitadas
src/lib/            dados (Supabase), cores, busca de livros, desafios
supabase/           tabelas do banco
```
