# Phased Build Plan (6–7 Month SIH 2027 Roadmap)

## Phase 1: Foundation, Clerk Auth & Supabase Schema (Weeks 1–3)
- Initialize Vite + React + TypeScript + Tailwind CSS with `docs/DESIGN.md` tokens.
- Configure **Clerk** (Email/Password + OTP + Google SSO) and link Clerk JWTs to **Supabase** third-party auth.
- Apply Supabase PostgreSQL migration (`supabase/migrations/0001_phase1_schema.sql`) with Row Level Security (`user_profiles`, `folders`, `problems`, `problem_hidden_tests`, `submissions`, `user_progress`, `daily_streaks`).
- Configure **Amazon S3** storage buckets via Amplify Gen 2 (`syllabus-docs/*`, `rubrics/*`, `answer-sheets/{entity_id}/*`).
- Build the 3-column dashboard shell hosted on **AWS Amplify Hosting**.

## Phase 2: Core SIH Differentiator — RAG Answer Sheet Analyzer (Weeks 4–9)
- Wire Faculty PDF uploads to S3 (`syllabus-docs/*` and `rubrics/*`) and Student handwritten answer sheets to `answer-sheets/{entity_id}/*`.
- Build Lambda ingestion pipeline (PDF chunking -> Vector Store via Bedrock KB / Supabase `pgvector`).
- Connect **Gemini 2.5 Flash** Vision OCR + grounded rubric evaluation with inline page citations.
- Store evaluation reports in Supabase `answer_evaluations` and render line-by-line feedback UI.

## Phase 3: Coding Lab & Streak Engine (Weeks 10–16)
- Seed original questions into `folders`, `problems`, and `problem_hidden_tests` (`DSA` & `Course/Semester`: C Lab, Java/OOPs Lab, DBMS).
- Build split-screen `/solve/:slug` editor (Monaco/CodeMirror).
- Wire **AWS Lambda** evaluator to **Judge0 API / OnlineCompiler.io** (`Run` 3 cases vs `Submit` hidden suite) writing results to Supabase using the service role.
- Connect `user_progress` and GitHub-style red `daily_streaks` heatmap.

## Phase 4: Google Classroom Alarm Engine (Weeks 17–21)
- Wire Google OAuth for Classroom read scopes.
- Create **EventBridge + Lambda** scheduled polling worker to sync deadlines into Supabase `classroom_alarms`.
- Add 48h / 24h / 3h notification triggers and `Open in Classroom` redirect button.

## Phase 5: Polish & SIH Stage Demo Readiness (Weeks 22–26)
- Configure Amplify CI/CD production branch & stress-test with peer accounts.
- Prepare offline-safe sample data backups for live judging.
- Finalize pitch deck highlighting Grounded RAG + Clerk/Supabase/AWS Scalability (no paid plans in SIH).
