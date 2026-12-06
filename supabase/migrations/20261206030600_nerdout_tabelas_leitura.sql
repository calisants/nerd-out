-- Tabelas do Nerd Out (no projeto Supabase "Anaquim"; o prefixo nerdout_ separa do resto).
-- Cada pessoa só vê e altera as próprias linhas (RLS).
create table public.nerdout_livros (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  autor text not null,
  capa_url text,
  total_paginas integer,
  pagina_atual integer not null default 0,
  genero text,
  status text not null check (status in ('quero-ler','lendo','lido')),
  criado_em timestamptz not null default now(),
  terminado_em timestamptz,
  atualizado_em timestamptz not null default now()
);
create index nerdout_livros_user_idx on public.nerdout_livros(user_id);

create table public.nerdout_anotacoes (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  livro_id text not null references public.nerdout_livros(id) on delete cascade,
  tipo text not null check (tipo in ('reflexao','citacao')),
  texto text not null,
  pagina integer,
  criado_em timestamptz not null default now()
);
create index nerdout_anotacoes_user_idx on public.nerdout_anotacoes(user_id);
create index nerdout_anotacoes_livro_idx on public.nerdout_anotacoes(livro_id);

create table public.nerdout_dias_leitura (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dia date not null,
  primary key (user_id, dia)
);

alter table public.nerdout_livros enable row level security;
alter table public.nerdout_anotacoes enable row level security;
alter table public.nerdout_dias_leitura enable row level security;

create policy "nerdout_livros_dono" on public.nerdout_livros for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "nerdout_anotacoes_dono" on public.nerdout_anotacoes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "nerdout_dias_dono" on public.nerdout_dias_leitura for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
