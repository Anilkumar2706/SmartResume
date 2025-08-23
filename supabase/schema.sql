-- Run this in Supabase SQL editor
create table if not exists resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamp with time zone default now(),
  unique (user_id)
);
-- Enable Row Level Security and policies
alter table resumes enable row level security;
create policy "Users can manage their resume"
  on resumes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);