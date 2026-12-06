-- Compartilhar conquistas entre contas (ex.: com a irmã), com privacidade:
-- - Cada pessoa tem um "código de amizade" e escolhe se quer compartilhar (começa desligado).
-- - O que vai para os amigos é só um resumo (conquistas e números), nunca títulos, anotações ou fotos.
-- - Amizade = convite pelo código + a outra pessoa aceitar. Qualquer uma das duas pode desfazer.

create table public.nerdout_compartilhado (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 40),
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{8}$'),
  compartilhar boolean not null default false,
  resumo jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

create table public.nerdout_amizades (
  id uuid primary key default gen_random_uuid(),
  de uuid not null references auth.users(id) on delete cascade,
  para uuid not null references auth.users(id) on delete cascade,
  nome_de text not null default '',
  nome_para text not null default '',
  aceita boolean not null default false,
  criado_em timestamptz not null default now(),
  unique (de, para),
  check (de <> para)
);
create index nerdout_amizades_para_idx on public.nerdout_amizades(para);

alter table public.nerdout_compartilhado enable row level security;
alter table public.nerdout_amizades enable row level security;

-- Ver: a própria linha; a de uma amiga só se ela escolheu compartilhar.
create policy "nerdout_compartilhado_ver" on public.nerdout_compartilhado for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      compartilhar
      and exists (
        select 1 from public.nerdout_amizades a
        where a.aceita
          and ((a.de = (select auth.uid()) and a.para = user_id) or (a.para = (select auth.uid()) and a.de = user_id))
      )
    )
  );
create policy "nerdout_compartilhado_criar" on public.nerdout_compartilhado for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "nerdout_compartilhado_mudar" on public.nerdout_compartilhado for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Amizades: as duas pessoas veem e podem desfazer. Criar e aceitar só pelas funções abaixo.
create policy "nerdout_amizades_ver" on public.nerdout_amizades for select to authenticated
  using ((select auth.uid()) in (de, para));
create policy "nerdout_amizades_desfazer" on public.nerdout_amizades for delete to authenticated
  using ((select auth.uid()) in (de, para));

-- Convidar pelo código. Se a outra pessoa já tinha convidado, vira amizade aceita.
create or replace function public.nerdout_convidar(p_codigo text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid();
  ela uuid;
  nome_ela text;
  meu_nome text;
begin
  if eu is null then raise exception 'precisa entrar'; end if;
  select user_id, nome into ela, nome_ela from public.nerdout_compartilhado where codigo = upper(trim(p_codigo));
  if ela is null then raise exception 'codigo nao encontrado'; end if;
  if ela = eu then raise exception 'esse codigo e seu'; end if;
  select nome into meu_nome from public.nerdout_compartilhado where user_id = eu;
  update public.nerdout_amizades set aceita = true where de = ela and para = eu;
  if not found then
    insert into public.nerdout_amizades (de, para, nome_de, nome_para)
    values (eu, ela, coalesce(meu_nome, ''), coalesce(nome_ela, ''))
    on conflict (de, para) do nothing;
  end if;
  return coalesce(nullif(nome_ela, ''), 'sua amiga');
end;
$$;

-- Aceitar um convite recebido.
create or replace function public.nerdout_aceitar(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.nerdout_amizades set aceita = true where id = p_id and para = auth.uid();
end;
$$;

revoke execute on function public.nerdout_convidar(text) from public, anon;
revoke execute on function public.nerdout_aceitar(uuid) from public, anon;
grant execute on function public.nerdout_convidar(text) to authenticated;
grant execute on function public.nerdout_aceitar(uuid) to authenticated;
