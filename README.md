# GreatStack — Academic Intelligence & Coding Lab (SIH 2027)

**GreatStack** is a unified, syllabus-aware academic intelligence platform, structured coding lab, and deadline-alarm engine built for engineering students (CSE & Non-CSE) and faculty.

## Core Pillars
1. **Grounded RAG Answer Sheet Analyzer:** Faculty upload official syllabus PDFs and marking rubrics; students upload photos/PDFs of handwritten answer sheets to receive line-by-line grading feedback with exact page/section citations.
2. **Structured Coding Lab (`Course/Semester` & `DSA Prep`):** Split-screen problem solver with database-driven folder hierarchies (`Arrays`, `Trees`, `OOPs Lab`, `DBMS`, `C Lab`), an integrated compiler (`Run` 3 sample cases / `Submit` full hidden suite), and peer-contributed hints.
3. **GitHub-Style Streak & Progress Tracker:** Tracks unique daily solved problems, folder completion percentages, and Easy/Medium/Hard breakdowns.
4. **Google Classroom Alarm Engine:** Syncs assignment deadlines to trigger proactive notification alarms (48h / 24h / 3h before due time) with a direct link to Google Classroom for submission.

## Tech Stack
- **Frontend:** Vite, React, TypeScript, Tailwind CSS (Hosted on AWS Amplify)
- **Auth:** Clerk (Email/Password + OTP + Google SSO, roles synced to Supabase)
- **Database & API:** Supabase (PostgreSQL + Row Level Security via Clerk JWT)
- **Storage:** Amazon S3 via AWS Amplify Gen 2 (`syllabus-docs/*`, `rubrics/*`, `answer-sheets/{entity_id}/*`)
- **Serverless Compute:** AWS Lambda + EventBridge
- **Code Execution:** Judge0 API / OnlineCompiler.io (via Lambda proxy)
- **AI / Vision:** Gemini 2.5 Flash (Handwritten OCR + Grounded RAG) + Bedrock KB / `pgvector`

## Strict Non-Goals (Out of Scope for SIH)
- **No College ERP Password Scraping:** GreatStack never prompts for, transmits, or stores external college portal passwords (`kiit.ac.in` or others).
- **No Paid Paywalls in SIH Build:** Monetization and subscription plans are deferred to the post-SIH marketplace phase.
- **No Copyrighted Problem Scraping:** All coding questions are original or faculty-curated (no direct LeetCode imports or branding).
- **No DIY Code Sandboxing:** Untrusted user code is never executed directly on local servers.

## Local Setup
```bash
npm install
cp .env.example .env.local # fill in Clerk and Supabase keys
npm run dev
```

## Documentation Index
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System design, RBAC, security rules, and domain parsing.
- [DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) — Supabase PostgreSQL schema, Clerk JWT RLS policies, and streak logic.
- [DESIGN.md](./docs/DESIGN.md) — Dark-mode color tokens, typography, and 3-column layout specs.
- [BUILD_PLAN.md](./docs/BUILD_PLAN.md) — 6–7 month phased roadmap for SIH 2027.
- [UPCOMING_TASK.md](./docs/UPCOMING_TASK.md) — Immediate sprint checklist.
