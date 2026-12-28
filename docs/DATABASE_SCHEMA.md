# DATABASE_SCHEMA.md — GreatStack (Supabase PostgreSQL + Clerk JWT)

Source migration: [`supabase/migrations/0001_phase1_schema.sql`](../supabase/migrations/0001_phase1_schema.sql)

## Auth & Identity Model
- Authentication is managed by **Clerk**.
- Every Supabase request carries a Clerk session JWT created via `createClerkSupabaseClient` in `src/lib/supabase.ts`.
- Helper functions in Postgres:
  - `public.clerk_user_id()` returns `nullif(auth.jwt() ->> 'sub', '')`.
  - `public.is_faculty()` checks `public.user_profiles.role = 'FACULTY'` for the current `clerk_user_id()`.

## Tables
| Table | Primary Key | Access (RLS) | Purpose |
| :--- | :--- | :--- | :--- |
| `user_profiles` | `clerk_user_id` | Own or `FACULTY` read; own update on benign fields only (`display_name`, `manual_academic_year`, `semester`, `branch`, `timezone`, `avatar_url`). Server creates via Clerk webhook. | User identity, dynamic batch year, and RBAC role (`STUDENT` / `FACULTY`). |
| `folders` | `id` (`slug` unique) | Authenticated read; `FACULTY` write | `DSA` and `COURSE` lab folder hierarchy. |
| `problems` | `id` (`slug` unique) | Authenticated read; `FACULTY` write | Public problem metadata, sample tests, starter code, and hints. |
| `problem_hidden_tests` | `problem_id` | **`FACULTY` & service role only** (zero student access) | Isolated hidden test suite JSON, `time_limit_ms`, `memory_limit_mb`. |
| `submissions` | `id` | Client read-only (own or `FACULTY`); server service-role writes | Run/Submit evaluation records indexed by `(clerk_user_id, created_at desc)`. |
| `user_progress` | `(clerk_user_id, problem_id)` | Client read-only (own or `FACULTY`); server service-role writes | Tracks `UNSOLVED` / `ATTEMPTED` / `SOLVED`, first solve time, and attempt count. |
| `daily_streaks` | `(clerk_user_id, date)` | Client read-only (own or `FACULTY`); server service-role writes | Tracks unique daily solved counts for the GitHub-style red heatmap. |

## Streak Integrity Rule
Inside the server-side grading transaction:
1. Lock or fetch `(clerk_user_id, problem_id)` in `user_progress`.
2. Increment `daily_streaks.unique_solved_count` (and matching difficulty counter) for the user's local calendar date **only** when all hidden tests pass **and** previous `status` was not `SOLVED`.
3. Update `user_progress.status = 'SOLVED'` and set `first_solved_at` atomically.

## Phase 2 Tables (`supabase/migrations/0002_phase2_rag_analyzer.sql`)
| Table | Primary Key | Access (RLS) | Purpose |
| :--- | :--- | :--- | :--- |
| `course_documents` | `id` (`s3_key` unique) | Students read `SYLLABUS` only; `FACULTY` manages `SYLLABUS` + `RUBRIC` | Tracks uploaded syllabus PDFs and private marking rubrics. |
| `document_chunks` | `id` | Students read `SYLLABUS` chunks only; `FACULTY` manages all | Chunked PDF text with `vector(768)` embeddings for `pgvector` retrieval. |
| `answer_evaluations` | `id` | Client read-only (own or `FACULTY`); server service-role writes | Grounded grading reports with scores and exact page/section citations. |
