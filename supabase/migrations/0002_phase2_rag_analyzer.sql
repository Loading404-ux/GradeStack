-- GreatStack Phase 2 Schema: Grounded RAG Answer Sheet Analyzer
-- Vector Store: Supabase pgvector (vector(768) for Gemini text-embedding-004)
-- Auth Provider: Clerk (JWT `sub` claim via public.clerk_user_id())
--
-- Security invariants:
-- 1. Rubric documents (`doc_type = 'RUBRIC'`) and their chunks are strictly
--    FACULTY & service-role only. Students can never list or read rubrics.
-- 2. `answer_evaluations` is client READ-ONLY. Only server-side grading workers
--    (AWS Lambda / Edge Function with service role) insert evaluation reports.

create extension if not exists vector;

do $$ begin
  create type public.course_doc_type as enum ('SYLLABUS', 'RUBRIC');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.evaluation_status as enum ('PENDING', 'COMPLETED', 'UNVERIFIED', 'FAILED');
exception when duplicate_object then null; end $$;

create table if not exists public.course_documents (
  id uuid primary key default gen_random_uuid(),
  course_code text not null,
  course_title text not null,
  doc_type public.course_doc_type not null,
  s3_key text not null unique,
  uploaded_by text not null references public.user_profiles(clerk_user_id),
  page_count integer,
  ingested_at timestamptz,
  created_at timestamptz not null default now(),
  constraint course_docs_s3_prefix_matches_type check (
    s3_key not like '%..%'
    and (
      (doc_type = 'SYLLABUS' and s3_key like 'syllabus-docs/%')
      or (doc_type = 'RUBRIC' and s3_key like 'rubrics/%')
    )
  )
);

create index if not exists idx_course_documents_course_type
  on public.course_documents (course_code, doc_type);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.course_documents(id) on delete cascade,
  page_number integer not null,
  section_title text,
  content text not null,
  embedding vector(768) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_document_chunks_doc_page
  on public.document_chunks (document_id, page_number);

create index if not exists idx_document_chunks_embedding_hnsw
  on public.document_chunks using hnsw (embedding vector_cosine_ops);

create table if not exists public.answer_evaluations (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null references public.user_profiles(clerk_user_id) on delete cascade,
  course_code text not null,
  syllabus_document_id uuid references public.course_documents(id),
  answer_sheet_s3_key text not null,
  status public.evaluation_status not null default 'PENDING',
  total_score numeric(5, 2),
  max_score numeric(5, 2),
  summary_feedback text,
  line_feedback_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_answer_evaluations_user_time
  on public.answer_evaluations (clerk_user_id, created_at desc);

-- Enable RLS
alter table public.course_documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.answer_evaluations enable row level security;

-- course_documents: students read SYLLABUS only; FACULTY manages SYLLABUS + RUBRIC
create policy "course_docs_students_read_syllabus"
  on public.course_documents for select
  using (public.clerk_user_id() is not null and doc_type = 'SYLLABUS');

create policy "course_docs_faculty_all"
  on public.course_documents for all
  using (public.is_faculty())
  with check (public.is_faculty() and uploaded_by = public.clerk_user_id());

-- document_chunks: students read SYLLABUS chunks only; FACULTY manages all
create policy "doc_chunks_students_read_syllabus"
  on public.document_chunks for select
  using (
    public.clerk_user_id() is not null
    and exists (
      select 1
      from public.course_documents cd
      where cd.id = document_chunks.document_id
        and cd.doc_type = 'SYLLABUS'
    )
  );

create policy "doc_chunks_faculty_all"
  on public.document_chunks for all
  using (public.is_faculty())
  with check (public.is_faculty());

-- answer_evaluations: client READ-ONLY (own or FACULTY); server service role writes
create policy "answer_evals_read_own_or_faculty"
  on public.answer_evaluations for select
  using (clerk_user_id = public.clerk_user_id() or public.is_faculty());

-- Explicit defense-in-depth revokes (TRUNCATE bypasses RLS in PostgreSQL)
revoke truncate on public.course_documents, public.document_chunks,
  public.answer_evaluations from anon, authenticated;
revoke insert, update, delete on public.answer_evaluations from anon, authenticated;

-- Cosine similarity retrieval RPC for server-side RAG evaluator (service role only)
create or replace function public.match_document_chunks(
  p_course_code text,
  p_query_embedding vector(768),
  p_match_count integer default 8
)
returns table (
  id uuid,
  document_id uuid,
  doc_type public.course_doc_type,
  s3_key text,
  page_number integer,
  section_title text,
  content text,
  similarity double precision
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select
    dc.id,
    dc.document_id,
    cd.doc_type,
    cd.s3_key,
    dc.page_number,
    dc.section_title,
    dc.content,
    1 - (dc.embedding <=> p_query_embedding) as similarity
  from public.document_chunks dc
  join public.course_documents cd on cd.id = dc.document_id
  where cd.course_code = p_course_code
  order by dc.embedding <=> p_query_embedding
  limit greatest(1, least(p_match_count, 20));
$$;

revoke execute on function public.match_document_chunks(text, vector, integer)
  from public, anon, authenticated;
