-- Profiles: one row per user, auto-created via trigger below
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  exam_track text check (exam_track in ('jee', 'neet')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Subjects: shared catalog across users
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  exam_track text not null check (exam_track in ('jee', 'neet', 'both')),
  icon text,
  color text,
  display_order int default 0
);

alter table public.subjects enable row level security;
drop policy if exists "subjects_read_all" on public.subjects;
create policy "subjects_read_all" on public.subjects for select using (true);

-- Chapters belong to a subject
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  name text not null,
  display_order int default 0,
  unique (subject_id, slug)
);

alter table public.chapters enable row level security;
drop policy if exists "chapters_read_all" on public.chapters;
create policy "chapters_read_all" on public.chapters for select using (true);

-- Questions belong to a chapter. Options stored as jsonb array of strings.
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  question_text text not null,
  options jsonb not null,
  correct_index int not null,
  solution_text text,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')) default 'medium',
  created_at timestamptz default now()
);

alter table public.questions enable row level security;
drop policy if exists "questions_read_all" on public.questions;
create policy "questions_read_all" on public.questions for select using (true);

-- Attempts: one row per question answered by a user
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_index int,
  is_correct boolean not null,
  time_taken_sec int default 0,
  attempted_at timestamptz default now()
);

create index if not exists attempts_user_idx on public.attempts(user_id);
create index if not exists attempts_question_idx on public.attempts(question_id);
create index if not exists attempts_attempted_at_idx on public.attempts(attempted_at desc);

alter table public.attempts enable row level security;
drop policy if exists "attempts_select_own" on public.attempts;
drop policy if exists "attempts_insert_own" on public.attempts;
create policy "attempts_select_own" on public.attempts for select using (auth.uid() = user_id);
create policy "attempts_insert_own" on public.attempts for insert with check (auth.uid() = user_id);

-- Bookmarks
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, question_id)
);

alter table public.bookmarks enable row level security;
drop policy if exists "bookmarks_select_own" on public.bookmarks;
drop policy if exists "bookmarks_insert_own" on public.bookmarks;
drop policy if exists "bookmarks_delete_own" on public.bookmarks;
create policy "bookmarks_select_own" on public.bookmarks for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on public.bookmarks for delete using (auth.uid() = user_id);

-- Test series
create table if not exists public.test_series (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  exam_track text not null check (exam_track in ('jee', 'neet')),
  subject_id uuid references public.subjects(id) on delete set null,
  duration_minutes int not null default 30,
  total_questions int not null default 10,
  description text
);

alter table public.test_series enable row level security;
drop policy if exists "test_series_read_all" on public.test_series;
create policy "test_series_read_all" on public.test_series for select using (true);

create table if not exists public.test_questions (
  test_id uuid not null references public.test_series(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  display_order int not null default 0,
  primary key (test_id, question_id)
);

alter table public.test_questions enable row level security;
drop policy if exists "test_questions_read_all" on public.test_questions;
create policy "test_questions_read_all" on public.test_questions for select using (true);
