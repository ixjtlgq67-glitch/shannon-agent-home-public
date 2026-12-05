-- Reader feedback for the P4b study. Idempotent.
-- A signed-in reader can insert and select only their own rows.
-- No update or delete grant. The team reviews the table from the Supabase SQL editor.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  page text not null default '',
  created_at timestamptz not null default now(),
  constraint feedback_body_len check (char_length(btrim(body)) between 1 and 2000),
  constraint feedback_page_len check (char_length(page) <= 200)
);

create index if not exists feedback_user_idx on public.feedback (user_id, created_at desc);

alter table public.feedback enable row level security;

drop policy if exists feedback_select on public.feedback;
drop policy if exists feedback_insert on public.feedback;
create policy feedback_select on public.feedback
  for select to authenticated
  using (user_id = auth.uid());
create policy feedback_insert on public.feedback
  for insert to authenticated
  with check (user_id = auth.uid());

revoke all on table public.feedback from anon;
revoke all on table public.feedback from authenticated;
grant select, insert on table public.feedback to authenticated;
