-- Vários hobbies: hobbies escolhidos (perfil), temas/ideias salvas e registros (descobertas e reflexões).
create table public.nerdout_perfil (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  hobbies text[] not null default '{}',
  atualizado_em timestamptz not null default now()
);

create table public.nerdout_temas (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  categoria text not null,
  tipo text not null check (tipo in ('tema','receita','projeto','experiencia')),
  titulo text not null,
  descricao text,
  status text not null check (status in ('quero','explorando','explorado')),
  progresso integer not null default 0 check (progresso between 0 and 100),
  sugestao_id text,
  criado_em timestamptz not null default now(),
  concluido_em timestamptz
);
create index nerdout_temas_user_idx on public.nerdout_temas(user_id);

create table public.nerdout_registros (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tema_id text references public.nerdout_temas(id) on delete cascade,
  categoria text not null,
  tipo text not null check (tipo in ('descoberta','reflexao')),
  texto text not null,
  criado_em timestamptz not null default now()
);
create index nerdout_registros_user_idx on public.nerdout_registros(user_id);
create index nerdout_registros_tema_idx on public.nerdout_registros(tema_id);

alter table public.nerdout_perfil enable row level security;
alter table public.nerdout_temas enable row level security;
alter table public.nerdout_registros enable row level security;

create policy "nerdout_perfil_dono" on public.nerdout_perfil for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "nerdout_temas_dono" on public.nerdout_temas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "nerdout_registros_dono" on public.nerdout_registros for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
