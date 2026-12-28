-- GreatStack Phase 1 Schema for Supabase (PostgreSQL)
-- Auth Provider: Clerk (JWT `sub` claim identifies the user)
--
-- Security invariants:
-- 1. `problem_hidden_tests` is completely isolated from `problems` and has ZERO
--    student SELECT access. Only FACULTY or the server-side service role may read it.
-- 2. `submissions`, `user_progress`, and `daily_streaks` are client READ-ONLY.
--    All writes happen via server-side Edge Functions / Lambda using the Supabase
--    service role after verifying hidden tests.
-- 3. `user_profiles` is server-created (Clerk webhook). Users may update only
--    benign profile fields (display_name, manual_academic_year, semester, branch,
--    timezone, avatar_url) — never role, email, college_domain, or batch_year.
-- 4. Streak integrity: increment `daily_streaks.unique_solved_count` ONLY inside a
--    transaction when a problem transitions from non-SOLVED to SOLVED.

-- Enums
do $$ begin
  create type public.user_role as enum ('STUDENT', 'FACULTY');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.folder_category as enum ('DSA', 'COURSE');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.difficulty_level as enum ('EASY', 'MEDIUM', 'HARD');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.progress_status as enum ('UNSOLVED', 'ATTEMPTED', 'SOLVED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.submission_verdict as enum (
    'PENDING',
    'ACCEPTED',
    'WRONG_ANSWER',
    'TIME_LIMIT_EXCEEDED',
    'RUNTIME_ERROR',
    'COMPILATION_ERROR'
  );
exception when duplicate_object then null; end $$;

-- Helper functions reading Clerk JWT claims
create or replace function public.clerk_user_id()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() ->> 'sub', '');
$$;

-- Tables
create table if not exists public.user_profiles (
  clerk_user_id text primary key,
  email text not null unique,
  display_name text not null,
  role public.user_role not null default 'STUDENT',
  college_domain text,
  batch_year integer,
  manual_academic_year integer check (manual_academic_year between 1 and 4),
  semester integer check (semester between 1 and 8),
  branch text,
  timezone text not null default 'Asia/Kolkata',
  avatar_url text check (avatar_url is null or avatar_url ~* '^https://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_faculty()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_profiles up
    where up.clerk_user_id = (select public.clerk_user_id())
      and up.role = 'FACULTY'
  );
$$;

revoke execute on function public.is_faculty() from public, anon;
grant execute on function public.is_faculty() to authenticated;

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  category public.folder_category not null,
  order_index integer not null,
  semester integer check (semester between 1 and 8),
  created_at timestamptz not null default now()
);

create index if not exists idx_folders_category_order
  on public.folders (category, order_index);

create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references public.folders(id) on delete cascade,
  slug text not null unique,
  title text not null,
  difficulty public.difficulty_level not null,
  statement_markdown text not null,
  constraints_markdown text,
  sample_tests_json jsonb not null,
  starter_code_json jsonb not null,
  hints_json jsonb,
  order_index integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_problems_folder_order
  on public.problems (folder_id, order_index);
create index if not exists idx_problems_difficulty
  on public.problems (difficulty);

-- Isolated hidden test cases table (zero student access)
create table if not exists public.problem_hidden_tests (
  problem_id uuid primary key references public.problems(id) on delete cascade,
  hidden_tests_json jsonb not null,
  time_limit_ms integer not null default 1000,
  memory_limit_mb integer not null default 256
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null references public.user_profiles(clerk_user_id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  language text not null,
  source_code text not null check (char_length(source_code) <= 65536),
  is_hidden_run boolean not null default false,
  verdict public.submission_verdict not null,
  passed_count integer not null default 0,
  total_count integer not null default 0,
  runtime_ms integer,
  memory_kb integer,
  stdout text,
  stderr text,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_user_time
  on public.submissions (clerk_user_id, created_at desc);

create table if not exists public.user_progress (
  clerk_user_id text not null references public.user_profiles(clerk_user_id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  status public.progress_status not null default 'UNSOLVED',
  first_solved_at timestamptz,
  last_attempt_at timestamptz,
  attempt_count integer not null default 0,
  primary key (clerk_user_id, problem_id)
);

create table if not exists public.daily_streaks (
  clerk_user_id text not null references public.user_profiles(clerk_user_id) on delete cascade,
  date date not null, -- Local calendar date in user's timezone
  unique_solved_count integer not null default 0,
  easy_solved_count integer not null default 0,
  medium_solved_count integer not null default 0,
  hard_solved_count integer not null default 0,
  primary key (clerk_user_id, date)
);

-- Enable Row Level Security (RLS) on every table
alter table public.user_profiles enable row level security;
alter table public.folders enable row level security;
alter table public.problems enable row level security;
alter table public.problem_hidden_tests enable row level security;
alter table public.submissions enable row level security;
alter table public.user_progress enable row level security;
alter table public.daily_streaks enable row level security;

-- RLS Policies: user_profiles (server-created; users can read own & update benign fields only)
create policy "user_profiles_select_own_or_faculty"
  on public.user_profiles for select
  using (clerk_user_id = public.clerk_user_id() or public.is_faculty());

create policy "user_profiles_update_own"
  on public.user_profiles for update
  using (clerk_user_id = public.clerk_user_id())
  with check (clerk_user_id = public.clerk_user_id());

-- Column-level privileges prevent users from modifying role, email, college_domain, batch_year
revoke insert, update, delete on public.user_profiles from authenticated, anon;
grant update (display_name, manual_academic_year, semester, branch, timezone, avatar_url, updated_at)
  on public.user_profiles to authenticated;

-- RLS Policies: folders & problems (authenticated read, FACULTY write)
create policy "folders_read_authenticated"
  on public.folders for select
  using (public.clerk_user_id() is not null);

create policy "folders_write_faculty"
  on public.folders for all
  using (public.is_faculty())
  with check (public.is_faculty());

create policy "problems_read_authenticated"
  on public.problems for select
  using (public.clerk_user_id() is not null);

create policy "problems_write_faculty"
  on public.problems for all
  using (public.is_faculty())
  with check (public.is_faculty());

-- RLS Policies: problem_hidden_tests (FACULTY & service role only; ZERO student access)
create policy "hidden_tests_faculty_only"
  on public.problem_hidden_tests for all
  using (public.is_faculty())
  with check (public.is_faculty());

-- RLS Policies: submissions, user_progress, daily_streaks (client READ-ONLY)
create policy "submissions_read_own_or_faculty"
  on public.submissions for select
  using (clerk_user_id = public.clerk_user_id() or public.is_faculty());

create policy "user_progress_read_own_or_faculty"
  on public.user_progress for select
  using (clerk_user_id = public.clerk_user_id() or public.is_faculty());

create policy "daily_streaks_read_own_or_faculty"
  on public.daily_streaks for select
  using (clerk_user_id = public.clerk_user_id() or public.is_faculty());

-- Explicit defense-in-depth revokes (TRUNCATE bypasses RLS in PostgreSQL)
revoke truncate on public.user_profiles, public.folders, public.problems,
  public.problem_hidden_tests, public.submissions, public.user_progress,
  public.daily_streaks from anon, authenticated;
revoke insert, update, delete on public.submissions, public.user_progress,
  public.daily_streaks from anon, authenticated;
