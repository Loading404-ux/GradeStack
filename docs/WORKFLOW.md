# WORKFLOW.md — GreatStack Development & Deployment Workflow

This document defines the daily engineering workflow, Git conventions, Clerk/Supabase/AWS environments, and Antigravity agent execution loop for **GreatStack**.

---

## 1. Daily Antigravity Agent Loop
Every time you start a coding session, follow this strict sequence:
1. **Read Context:** Check `docs/AGENT.md` (rules) and `docs/UPCOMING_TASK.md` (current sprint).
2. **Pick ONE Task:** Work on a single checkbox item from `docs/UPCOMING_TASK.md` at a time.
3. **Verify Schema Alignment:** Ensure any new frontend query or mutation matches `docs/DATABASE_SCHEMA.md` (`supabase/migrations/0001_phase1_schema.sql`).
4. **Implement & Typecheck:** Write modular TypeScript code using `docs/DESIGN.md` tokens.
5. **Test Locally:** Verify `npm run typecheck`, `npx tsc -p amplify/tsconfig.json --noEmit`, and `npm run build` pass with zero errors.
6. **Update Docs:** Check off completed items in `docs/UPCOMING_TASK.md`.

---

## 2. Environments
| Environment | Command / Trigger | Purpose |
| :--- | :--- | :--- |
| **Frontend Dev** | `npm run dev` | Runs Vite + React locally with `.env.local` (Clerk + Supabase keys). |
| **Supabase DB** | Apply `supabase/migrations/*.sql` | PostgreSQL schema + Row Level Security enforcing Clerk JWT `sub`. |
| **S3 Storage Sandbox** | `npx ampx sandbox` | Personal AWS Amplify Gen 2 sandbox for S3 buckets only (`amplify/storage/resource.ts`). |
| **Staging / PR** | Push to `dev` branch | Preview deployment automatically. |
| **Production (SIH)** | Merge to `main` branch | Live SIH 2027 demo environment with locked CI/CD. |

> **Never** commit `.env`, `.env.local`, or `amplify_outputs.json` to Git. Keep secrets in `.gitignore` and use `.env.example` as the template.

---

## 3. Git Branching & Commit Convention
- **Branches:**
  - `main` — Production / SIH demo ready (always stable).
  - `dev` — Integration branch for completed features.
  - `feat/<short-name>` — New features (e.g., `feat/rag-analyzer`, `feat/dsa-folders`).
  - `fix/<short-name>` — Bug fixes (e.g., `fix/streak-duplicate-count`).
- **Commit Format (Conventional Commits):**
  - `feat(auth): wire clerk provider and supabase jwt client`
  - `feat(db): add supabase phase 1 schema with clerk rls`
  - `feat(rag): add gemini 2.5 flash ocr evaluation lambda`
  - `docs: update upcoming tasks after phase 1`

---

## 4. Feature Implementation Workflows

### A. Adding a New Coding Problem
1. Add the original question JSON (prompt, starter code, 3 sample tests, hidden tests, `timeLimitMs`, `memoryLimitMb`) to `seed/dsa/` or `seed/course/`.
2. Push to Supabase `folders`, `problems`, and `problem_hidden_tests` via a service-role seed script (never hardcode questions in React components).
3. Verify the split-screen `/solve/:slug` view runs sample tests via **Run** and hidden tests via **Submit** (Lambda -> Judge0).

### B. Modifying Backend Schema (`supabase/migrations/`)
1. Add a new numbered SQL migration in `supabase/migrations/`.
2. Update `docs/DATABASE_SCHEMA.md` to match.
3. Apply the migration to your Supabase project and test RLS policies (`STUDENT` read-only on progress/streaks vs `FACULTY` write).

### C. Deploying RAG & Lambda Changes
1. Test the Lambda payload locally with a sample syllabus chunk and mock OCR output.
2. Confirm the system prompt includes the strict grounding lock (*"I cannot verify this from the course material"*).
3. Verify S3 upload keys follow `syllabus-docs/*` (Faculty write, Auth read), `rubrics/*` (Faculty only), and `answer-sheets/{entity_id}/*` (Student owner).

---

## 5. Pre-Merge Checklist
- [ ] `npm run typecheck`, `npx tsc -p amplify/tsconfig.json --noEmit`, and `npm run build` pass with zero errors.
- [ ] No external college ERP passwords (`kiit.ac.in`) are requested or stored anywhere.
- [ ] No `hidden_tests_json` fields are exposed to frontend queries.
- [ ] UI adheres to `#0B0F19` / `#111827` / `#3B82F6` dark tokens from `docs/DESIGN.md`.
- [ ] `docs/UPCOMING_TASK.md` is updated.
