# Nerd Out

Diário de interesses e hobbies para aproveitar melhor o tempo longe das redes sociais.
Você escolhe seus hobbies (livros, séries e filmes, culinária, mitologia, história, arte,
música, atividades manuais), recebe sugestões de temas para estudar, receitas para testar,
projetos para criar e experiências para viver, salva descobertas, escreve reflexões e
gira a roleta de desafios quando bater vontade de abrir o TikTok.

**Abrir o app:** https://calisants.github.io/nerd-out/

## Telas

1. **Início**: "Seu repertório de curiosidades". 4 cartões (temas explorados, ideias salvas, sequência, categoria favorita), roleta de ideias, gráfico do repertório, últimos temas, sugestões e últimas descobertas.
2. **Explorar**: sugestões por hobby, para salvar em "Meus temas".
3. **Meus temas**: o que você salvou, em "Quero", "Explorando" e "Feitos". Cada tema tem progresso, descobertas e reflexões.
4. **Livros**: estante com "Quero ler", "Lendo" e "Lido", página atual e anotações.
5. **Roleta**: sorteia um desafio curto de um dos seus hobbies.
6. **Meus hobbies**: escolha quais assuntos acompanhar (no rodapé do Início).

Para adicionar um livro, digite o título: o app busca capa e autor no Google Books
(e, se ele falhar, na Open Library). Também dá para adicionar à mão.

## Como publicar uma nova versão do site

```bash
npm run publicar   # gera o site e envia para a branch gh-pages
```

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
