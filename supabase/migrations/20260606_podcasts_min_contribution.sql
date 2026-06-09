-- Add min_contribution column to podcasts table
-- Required by the mobile app (centurion-mobile) to gate content by P2P score
alter table public.podcasts
  add column if not exists min_contribution int not null default 0;

comment on column public.podcasts.min_contribution is
  'Minimum P2P contribution score (0-100) required to access this episode. 0 = free for all members.';
