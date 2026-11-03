-- AInspire 5기 강의실 — run once in the SQL editor of the shared Supabase project
-- "imweb-order-mail" (ainspire org). All 5기 tables use the gen5_ prefix so they
-- never touch existing tables. Server-only access with the service role key;
-- RLS is on with no policies and anon/authenticated have no grants.

create table if not exists public.gen5_otp_challenges (
  id text primary key,
  phone text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists gen5_otp_challenges_expires_idx on public.gen5_otp_challenges (expires_at);

create table if not exists public.gen5_otp_sends (
  id bigint generated always as identity primary key,
  phone text not null,
  sent_at timestamptz not null default now()
);
create index if not exists gen5_otp_sends_phone_time_idx on public.gen5_otp_sends (phone, sent_at desc);

create table if not exists public.gen5_imweb_tokens (
  site_code text primary key,
  access_token text not null,
  refresh_token text not null,
  unit_code text,
  updated_at timestamptz not null default now()
);

alter table public.gen5_otp_challenges enable row level security;
alter table public.gen5_otp_sends enable row level security;
alter table public.gen5_imweb_tokens enable row level security;

revoke all on public.gen5_otp_challenges, public.gen5_otp_sends, public.gen5_imweb_tokens from anon, authenticated;
grant select, insert, update, delete on public.gen5_otp_challenges, public.gen5_otp_sends, public.gen5_imweb_tokens to service_role;
grant usage, select on sequence public.gen5_otp_sends_id_seq to service_role;

-- 2026-10-29: viewing period start per member and part (fixed on first sight), and dashboard notices.
create table if not exists public.gen5_access_starts (
  member_code text not null,
  part_id text not null,
  started_at timestamptz not null,
  basis text not null check (basis in ('payment', 'first_seen')),
  order_no text,
  created_at timestamptz not null default now(),
  primary key (member_code, part_id)
);

create table if not exists public.gen5_notices (
  id bigint generated always as identity primary key,
  title text not null,
  body text,
  published_at timestamptz not null default now(),
  hidden boolean not null default false
);

alter table public.gen5_access_starts enable row level security;
alter table public.gen5_notices enable row level security;
revoke all on public.gen5_access_starts, public.gen5_notices from anon, authenticated;
grant select, insert, update, delete on public.gen5_access_starts, public.gen5_notices to service_role;
grant usage, select on sequence public.gen5_notices_id_seq to service_role;

-- 2026-10-29: 이어서 보기 — last playback position per member and lesson.
create table if not exists public.gen5_watch_progress (
  user_id text not null,
  lesson_id text not null,
  position_seconds numeric not null check (position_seconds >= 0),
  duration_seconds numeric not null check (duration_seconds > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index if not exists gen5_watch_progress_recent_idx on public.gen5_watch_progress (user_id, updated_at desc);

alter table public.gen5_watch_progress enable row level security;
revoke all on public.gen5_watch_progress from anon, authenticated;
grant select, insert, update, delete on public.gen5_watch_progress to service_role;
-- 2026-11-03: Imweb member groups shared by every server instance for 10 minutes,
-- and kept as the last good answer when Imweb is down or rate-limits.
create table if not exists public.gen5_member_groups (
  member_code text primary key,
  groups text[] not null default '{}',
  checked_at timestamptz not null default now()
);
alter table public.gen5_member_groups enable row level security;
revoke all on public.gen5_member_groups from anon, authenticated;
grant select, insert, update, delete on public.gen5_member_groups to service_role;
