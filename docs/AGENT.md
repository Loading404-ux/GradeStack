# AGENT.md — GreatStack Engineering Rules (Antigravity)

You are building **GreatStack**, an SIH 2027 Smart Education platform powered by **React + Vite + TypeScript + Tailwind CSS**, **Clerk** (auth), **Supabase** (PostgreSQL database + RLS), and **AWS** (S3 storage, Lambda compute, EventBridge). Follow every rule in this file before writing or editing code.

## 1. Source of Truth
Always read and align with the project docs before implementing a feature:
- `README.md` — Scope, core pillars, and non-goals
- `docs/ARCHITECTURE.md` — System flow, RBAC, and security rules
- `docs/DATABASE_SCHEMA.md` — Supabase PostgreSQL schema (`supabase/migrations/0001_phase1_schema.sql`)
- `docs/DESIGN.md` — Dark-mode tokens, typography, and 3-column layout
- `docs/BUILD_PLAN.md` — Phased roadmap
- `docs/UPCOMING_TASK.md` — Current sprint checklist

## 2. Locked Tech Stack
- **Frontend:** Vite, React, TypeScript, Tailwind CSS
- **Hosting:** AWS Amplify Hosting
- **Auth:** Clerk (Email/Password + OTP + Google SSO; `STUDENT` / `FACULTY` roles stored in `user_profiles`)
- **Database & API:** Supabase (PostgreSQL + Row Level Security enforcing Clerk JWT `sub`)
- **Storage:** Amazon S3 (`syllabus-docs/*`, `rubrics/*`, `answer-sheets/{entity_id}/*`)
- **Compute:** AWS Lambda + EventBridge
- **Code Execution:** Judge0 API / OnlineCompiler.io (called via Lambda only)
- **AI / Vision:** Gemini 2.5 Flash + Grounded RAG (Bedrock Knowledge Bases or Supabase `pgvector`)

**Do NOT** reintroduce Amazon Cognito, AppSync, DynamoDB, Firebase, or separate custom Express servers unless explicitly requested. Do not change the payment system policy (no paywalls in the SIH build).

## 3. Hard Security & Compliance Guardrails
- **No External ERP Passwords:** Never build forms, APIs, or tables that collect, transmit, or store college portal passwords (e.g., `kiit.ac.in`).
- **Hidden Test Cases Are Server-Only:** Never expose or query `hidden_tests_json` on the frontend. All `Submit` evaluations run inside a server-side Lambda/Edge Function using the Supabase service role.
- **No Client-Side Verdict/Streak Writes:** `submissions`, `user_progress`, and `daily_streaks` are client read-only under RLS. Only server-side evaluators write to them.
- **No Unsandboxed Execution:** Never run user-submitted code locally with `eval`, `child_process`, or DIY containers.
- **RAG Grounding Lock:** Every answer-sheet evaluation prompt must restrict outputs to retrieved syllabus/rubric chunks, include exact page/section citations, and return *"I cannot verify this from the course material"* when context is missing.
- **No Paid Paywalls:** Do not add Stripe/Razorpay or subscription gates in the SIH build.
- **No Copyrighted Scraping:** Never scrape LeetCode or use LeetCode branding in the UI. Label the tab **DSA Prep**.

## 4. Coding & UI Conventions
- **Theme Tokens Only:** Use the exact dark palette from `docs/DESIGN.md` (`#0B0F19` canvas, `#111827` surface, `border-white/10`, `#3B82F6` accent).
- **No Empty Placeholder Columns:** Problem tables show only `Status`, `Problem Title`, `Difficulty`, `Practice (</>)`, and `Hints`.
- **Dynamic Academic Year:** Never hardcode batch years (`26 = 1st year`). Use `inferBatchYear` and `inferAcademicYear` from `docs/ARCHITECTURE.md` with manual fallback for unrecognized college domains.
- **Streak Integrity:** Increment `daily_streaks.unique_solved_count` **only** when a user passes **all** hidden tests for a problem whose previous `user_progress.status` was not `SOLVED`.

## 5. Development Workflow
1. Check `docs/UPCOMING_TASK.md` and work on one sprint item at a time.
2. Keep frontend components modular and aligned with `supabase/migrations/0001_phase1_schema.sql`.
3. Never delete existing doc specs or auth rules without explaining why.
4. Update `docs/UPCOMING_TASK.md` checkboxes as tasks are completed.
