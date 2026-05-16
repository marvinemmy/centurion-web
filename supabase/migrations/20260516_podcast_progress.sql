-- Track podcast episode listening progress per user
create table if not exists public.podcast_episode_progress (
  id           uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null references auth.users(id) on delete cascade,
  episode_slug text        not null,
  series_title text        not null,
  completed    boolean     not null default false,
  progress_sec int         not null default 0,
  last_played  timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  unique(user_id, episode_slug)
);

alter table public.podcast_episode_progress enable row level security;

create policy "Users can manage own podcast progress"
  on public.podcast_episode_progress for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists idx_pep_user   on public.podcast_episode_progress(user_id);
create index if not exists idx_pep_series on public.podcast_episode_progress(user_id, series_title);
