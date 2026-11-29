create table if not exists public.neet_pulse_email_deliveries (
  user_id uuid not null references auth.users (id) on delete cascade,
  report_key text not null,
  recipient text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, report_key)
);

alter table public.neet_pulse_email_deliveries enable row level security;
revoke all on public.neet_pulse_email_deliveries from public, anon, authenticated;
grant select, insert on public.neet_pulse_email_deliveries to service_role;
