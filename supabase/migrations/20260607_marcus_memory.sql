-- marcus_memory: persistent memory for the MARCUS AI assistant
create table if not exists marcus_memory (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  category    text not null check (category in ('identity','preferences','projects','relationships','notes')),
  key         text not null,
  value       text not null,
  updated_at  timestamptz not null default now(),
  unique(user_id, key)
);

alter table marcus_memory enable row level security;

create policy "Users manage own memories" on marcus_memory
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists idx_marcus_memory_user on marcus_memory(user_id);
