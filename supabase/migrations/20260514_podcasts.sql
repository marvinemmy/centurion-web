-- Podcasts table
create table if not exists public.podcasts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  series_title    text not null,
  episode_number  int  not null,
  episode_title   text not null,
  description     text,
  duration_sec    int,
  audio_url       text not null,
  artwork_url     text,
  category        text,  -- marketing, funnels, business, content, mindset
  published_at    timestamptz default now(),
  created_at      timestamptz default now()
);

-- Public read, service-role write
alter table public.podcasts enable row level security;

create policy "Public can read podcasts"
  on public.podcasts for select
  using (true);

create policy "Service role can manage podcasts"
  on public.podcasts for all
  using (auth.role() = 'service_role');

-- Indexes
create index if not exists idx_podcasts_slug     on public.podcasts(slug);
create index if not exists idx_podcasts_category on public.podcasts(category);
create index if not exists idx_podcasts_series   on public.podcasts(series_title);
create index if not exists idx_podcasts_ep       on public.podcasts(series_title, episode_number);
