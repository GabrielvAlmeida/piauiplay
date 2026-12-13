-- ============================================================
--  PIAUÍ PLAY — banco de dados
--  Cole TUDO isto no Supabase → SQL Editor → New query → Run.
--  Pode rodar mais de uma vez sem problema.
-- ============================================================

-- Avaliações e comentários (uma por pessoa por título)
create table if not exists public.avaliacoes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug        text not null,
  nota        smallint not null check (nota between 1 and 5),
  comentario  text check (char_length(comentario) <= 1000),
  autor_nome  text not null check (char_length(autor_nome) between 1 and 80),
  created_at  timestamptz not null default now(),
  unique (user_id, slug)
);
create index if not exists avaliacoes_slug_idx on public.avaliacoes (slug);

-- Curtidas
create table if not exists public.curtidas (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug       text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, slug)
);

-- Contador de visualizações
create table if not exists public.visualizacoes (
  slug  text primary key,
  total bigint not null default 0
);

-- ---------- Segurança (Row Level Security) ----------
alter table public.avaliacoes    enable row level security;
alter table public.curtidas      enable row level security;
alter table public.visualizacoes enable row level security;

drop policy if exists "avaliacoes: todos leem"        on public.avaliacoes;
drop policy if exists "avaliacoes: dono cria"         on public.avaliacoes;
drop policy if exists "avaliacoes: dono edita"        on public.avaliacoes;
drop policy if exists "avaliacoes: dono apaga"        on public.avaliacoes;
create policy "avaliacoes: todos leem"  on public.avaliacoes for select using (true);
create policy "avaliacoes: dono cria"   on public.avaliacoes for insert to authenticated with check (auth.uid() = user_id);
create policy "avaliacoes: dono edita"  on public.avaliacoes for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "avaliacoes: dono apaga"  on public.avaliacoes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "curtidas: dono le"    on public.curtidas;
drop policy if exists "curtidas: dono cria"  on public.curtidas;
drop policy if exists "curtidas: dono apaga" on public.curtidas;
create policy "curtidas: dono le"    on public.curtidas for select to authenticated using (auth.uid() = user_id);
create policy "curtidas: dono cria"  on public.curtidas for insert to authenticated with check (auth.uid() = user_id);
create policy "curtidas: dono apaga" on public.curtidas for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "visualizacoes: todos leem" on public.visualizacoes;
create policy "visualizacoes: todos leem" on public.visualizacoes for select using (true);
-- ninguém escreve direto: só pela função abaixo

create or replace function public.incrementar_visualizacao(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.visualizacoes (slug, total) values (left(p_slug, 120), 1)
  on conflict (slug) do update set total = public.visualizacoes.total + 1;
$$;
revoke all on function public.incrementar_visualizacao(text) from public;
grant execute on function public.incrementar_visualizacao(text) to anon, authenticated;
