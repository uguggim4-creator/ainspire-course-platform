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

-- 2026-12-02: 수강생 질문 챗봇(AI 답변) 사용량. 질문 글은 저장하지 않고 사람·날짜별 횟수와 토큰, 비용만 둔다.
-- 하루 횟수 제한과 한 달 전체 금액 상한(web/lib/chat/usage.ts)에 쓴다.
create table if not exists public.gen5_ai_usage (
  user_id text not null,
  day date not null,
  questions integer not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0,
  cache_read_tokens bigint not null default 0,
  cache_write_tokens bigint not null default 0,
  cost_usd numeric(12, 6) not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists gen5_ai_usage_day_idx on public.gen5_ai_usage (day);

alter table public.gen5_ai_usage enable row level security;
revoke all on public.gen5_ai_usage from anon, authenticated;
grant select, insert, update, delete on public.gen5_ai_usage to service_role;

-- 한 번의 답을 더한다(동시에 들어와도 빠지지 않게 한 문장으로).
create or replace function public.gen5_ai_usage_add(
  p_user_id text, p_day date, p_input bigint, p_output bigint, p_cache_read bigint, p_cache_write bigint, p_cost numeric
) returns void language sql security definer set search_path = public as $$
  insert into public.gen5_ai_usage as u (user_id, day, questions, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, updated_at)
  values (p_user_id, p_day, 1, p_input, p_output, p_cache_read, p_cache_write, p_cost, now())
  on conflict (user_id, day) do update set
    questions = u.questions + 1,
    input_tokens = u.input_tokens + excluded.input_tokens,
    output_tokens = u.output_tokens + excluded.output_tokens,
    cache_read_tokens = u.cache_read_tokens + excluded.cache_read_tokens,
    cache_write_tokens = u.cache_write_tokens + excluded.cache_write_tokens,
    cost_usd = u.cost_usd + excluded.cost_usd,
    updated_at = now();
$$;
revoke all on function public.gen5_ai_usage_add(text, date, bigint, bigint, bigint, bigint, numeric) from public, anon, authenticated;
grant execute on function public.gen5_ai_usage_add(text, date, bigint, bigint, bigint, bigint, numeric) to service_role;

-- 5기 수강생 안내 메일 발송 기록(사용자 지시 2026-12-15). 회원 한 사람에게 한 번만 보낸다.
-- 메일 주소·이름은 남기지 않는다. status: sending(보내는 중) / sent(보냄).
create table if not exists public.gen5_welcome_mails (
  member_code text primary key,
  status text not null default 'sending',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.gen5_welcome_mails enable row level security;
revoke all on public.gen5_welcome_mails from anon, authenticated;
grant select, insert, update, delete on public.gen5_welcome_mails to service_role;

-- 피드백 탭(사용자 지시 2026-12-17). 수강생이 유튜브·Vimeo 링크와 봐 줬으면 하는 시점(asks)을 올리고,
-- 수강생·강사가 시점별로 댓글을 단다. 영상 파일은 두지 않는다. 지우기는 hidden=true로 숨긴다.
-- author_name은 아임웹 회원 이름 그대로(사용자 지시 2026-12-17 "실명 굳이 가리지 말자").
create table if not exists public.gen5_feedback_posts (
  id bigint generated always as identity primary key,
  user_id text not null,
  author_name text not null,
  provider text not null check (provider in ('youtube', 'vimeo')),
  video_id text not null,
  video_hash text,
  thumb text,
  title text not null,
  note text,
  asks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  hidden boolean not null default false
);
create index if not exists gen5_feedback_posts_user on public.gen5_feedback_posts (user_id, created_at);

create table if not exists public.gen5_feedback_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.gen5_feedback_posts (id),
  user_id text not null,
  author_name text not null,
  is_staff boolean not null default false,
  seconds integer,
  body text not null,
  created_at timestamptz not null default now(),
  hidden boolean not null default false
);
create index if not exists gen5_feedback_comments_post on public.gen5_feedback_comments (post_id);
create index if not exists gen5_feedback_comments_user on public.gen5_feedback_comments (user_id, created_at);

alter table public.gen5_feedback_posts enable row level security;
alter table public.gen5_feedback_comments enable row level security;
revoke all on public.gen5_feedback_posts, public.gen5_feedback_comments from anon, authenticated;
grant select, insert, update on public.gen5_feedback_posts, public.gen5_feedback_comments to service_role;
grant usage, select on sequence public.gen5_feedback_posts_id_seq, public.gen5_feedback_comments_id_seq to service_role;
