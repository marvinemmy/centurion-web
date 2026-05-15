-- site_config: admin-managed key-value store for public site KPIs
-- Values here override the fallback defaults in lib/site-stats.ts
-- Update a value: UPDATE site_config SET value = '99', updated_at = now() WHERE key = 'satisfaction_pct';
-- Then POST /api/revalidate-stats (with x-revalidate-secret header) to flush the ISR cache.

create table if not exists public.site_config (
  key        text primary key,
  value      text not null,
  updated_at timestamptz default now()
);

-- Seed initial values (idempotent)
insert into public.site_config (key, value) values
  ('monthly_price',    '47'),
  ('lifetime_price',   '597'),
  ('commission_rate',  '40'),
  ('cookie_days',      '30'),
  ('hold_days',        '45'),
  ('rating',           '4.9'),
  ('satisfaction_pct', '98'),
  ('results_90day_pct','73')
on conflict (key) do nothing;

-- RLS: public read, service-role-only write
alter table public.site_config enable row level security;

drop policy if exists "site_config_public_read" on public.site_config;
create policy "site_config_public_read"
  on public.site_config for select
  to anon, authenticated
  using (true);
