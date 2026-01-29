create table if not exists public.game_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  merit bigint not null default 0,
  lifetime_merit bigint not null default 0,
  karma integer not null default 0,
  multiplier numeric not null default 1,
  level integer not null default 1,
  temple_stage integer not null default 1,
  temple_clicks bigint not null default 0,
  manual_clicks_total bigint not null default 0,
  combo_count integer not null default 0,
  last_click_at timestamptz,
  click_window_start timestamptz,
  click_window_count integer not null default 0,
  warning_window_start timestamptz,
  warning_count integer not null default 0,
  debuff_until timestamptz,
  offering_type text,
  offering_bonus numeric not null default 0,
  offering_ends_at timestamptz,
  last_auto_at timestamptz,
  last_seen_at timestamptz,
  online_since timestamptz,
  wisdom_root numeric not null default 0,
  rebirth_count integer not null default 0,
  offering_spent bigint not null default 0,
  release_count integer not null default 0,
  release_cooldown_until timestamptz,
  zen_count integer not null default 0,
  zen_cooldown_until timestamptz,
  talent_points jsonb not null default '{}'::jsonb,
  talent_levels jsonb not null default '{}'::jsonb,
  vows_last_at timestamptz,
  last_tx_id text,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_game_state_updated_at on public.game_state;
create trigger set_game_state_updated_at
before update on public.game_state
for each row execute function public.set_updated_at();

alter table public.game_state enable row level security;

drop policy if exists "select own game_state" on public.game_state;
create policy "select own game_state"
  on public.game_state for select
  using (auth.uid() = user_id);

drop policy if exists "insert own game_state" on public.game_state;
create policy "insert own game_state"
  on public.game_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "update own game_state" on public.game_state;
create policy "update own game_state"
  on public.game_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace view public.leaderboard as
select user_id, display_name, level, lifetime_merit
from public.game_state
order by lifetime_merit desc
limit 50;

alter table public.game_state
  add column if not exists temple_stage integer not null default 1,
  add column if not exists temple_clicks bigint not null default 0,
  add column if not exists manual_clicks_total bigint not null default 0,
  add column if not exists combo_count integer not null default 0,
  add column if not exists last_click_at timestamptz,
  add column if not exists click_window_start timestamptz,
  add column if not exists click_window_count integer not null default 0,
  add column if not exists warning_window_start timestamptz,
  add column if not exists warning_count integer not null default 0,
  add column if not exists debuff_until timestamptz,
  add column if not exists offering_type text,
  add column if not exists offering_bonus numeric not null default 0,
  add column if not exists offering_ends_at timestamptz,
  add column if not exists last_auto_at timestamptz,
  add column if not exists last_seen_at timestamptz,
  add column if not exists online_since timestamptz,
  add column if not exists wisdom_root numeric not null default 0,
  add column if not exists rebirth_count integer not null default 0,
  add column if not exists offering_spent bigint not null default 0,
  add column if not exists release_count integer not null default 0,
  add column if not exists release_cooldown_until timestamptz,
  add column if not exists zen_count integer not null default 0,
  add column if not exists zen_cooldown_until timestamptz,
  add column if not exists talent_points jsonb not null default '{}'::jsonb,
  add column if not exists talent_levels jsonb not null default '{}'::jsonb,
  add column if not exists vows_last_at timestamptz,
  add column if not exists last_tx_id text;
