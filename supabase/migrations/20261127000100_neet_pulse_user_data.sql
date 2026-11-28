create table if not exists public.neet_pulse_user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.neet_pulse_user_data enable row level security;
grant select, insert, update on public.neet_pulse_user_data to authenticated;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'neet_pulse_user_data'
      and policyname = 'Users read their own NEET Pulse data'
  ) then
    create policy "Users read their own NEET Pulse data"
      on public.neet_pulse_user_data for select to authenticated
      using (auth.uid() = user_id);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'neet_pulse_user_data'
      and policyname = 'Users create their own NEET Pulse data'
  ) then
    create policy "Users create their own NEET Pulse data"
      on public.neet_pulse_user_data for insert to authenticated
      with check (auth.uid() = user_id);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'neet_pulse_user_data'
      and policyname = 'Users update their own NEET Pulse data'
  ) then
    create policy "Users update their own NEET Pulse data"
      on public.neet_pulse_user_data for update to authenticated
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
