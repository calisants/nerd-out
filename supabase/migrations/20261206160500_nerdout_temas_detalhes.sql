-- Campos extras de "Já fiz", próprios de cada hobby (ex.: {"link": "https://...", "ferramentas": "Claude, Expo"}).
alter table public.nerdout_temas add column if not exists detalhes jsonb not null default '{}'::jsonb;
