-- AInspire 5기 강의실 — run once in the SQL editor of the NEW 5기 Supabase project
-- (not the 4기 / order-mail project). Server-only access with the service role key;
-- RLS is on with no policies, so the anon key can read or write nothing.

-- Login codes: only an HMAC of the code is stored, rows expire after 5 minutes.
create table if not exists public.otp_challenges (
  id          text primary key,
  phone       text not null,
  code_hash   text not null,
  expires_at  timestamptz not null,
  attempts    int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists otp_challenges_expires_idx on public.otp_challenges (expires_at);

-- Send log for the per-phone resend gap and hourly cap.
create table if not exists public.otp_sends (
  id       bigint generated always as identity primary key,
  phone    text not null,
  sent_at  timestamptz not null default now()
);
create index if not exists otp_sends_phone_time_idx on public.otp_sends (phone, sent_at desc);

-- Imweb OAuth tokens for our own site (one row per site code).
create table if not exists public.imweb_tokens (
  site_code      text primary key,
  access_token   text not null,
  refresh_token  text not null,
  unit_code      text,
  updated_at     timestamptz not null default now()
);

alter table public.otp_challenges enable row level security;
alter table public.otp_sends      enable row level security;
alter table public.imweb_tokens   enable row level security;
