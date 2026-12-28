# Architecture

## 1. High-Level Flow
```text
[React + Vite Frontend (Hosted on AWS Amplify)]
   ├── Auth Layer ──────────> Clerk (Email/Password + OTP + Google SSO + Session JWT)
   ├── Data & Progress ─────> Supabase (PostgreSQL + RLS using Clerk JWT `sub` claim)
   ├── File Storage ────────> Amazon S3 (Syllabus PDFs, Rubrics, Handwritten Answer Sheets)
   ├── Code Execution ──────> AWS Lambda Function ──> Judge0 API / OnlineCompiler.io
   ├── RAG & OCR Pipeline ──> AWS Lambda Function ──> Gemini 2.5 Flash + Vector Store (Bedrock / pgvector)
   └── Deadline Sync ───────> AWS Lambda (EventBridge Cron) ──> Google Classroom API
```

## 2. Role-Based Access Control (RBAC)
- **Roles (MVP):** `STUDENT`, `FACULTY` (stored in `public.user_profiles.role`, provisioned via server-side Clerk webhook — never client-editable).
- **Deferred (Future):** `ADMIN`, `DEAN`, Mobile App

## 3. Domain & Academic Year Parsing
Never hardcode batch years (e.g., `26 = 1st year`). Use a dynamic helper with manual fallback for non-KIIT colleges:
```ts
export function inferBatchYear(email: string): number | null {
  const match = email.match(/^(\d{2})\d+@kiit\.ac\.in$/i);
  if (!match) return null;
  return 2000 + parseInt(match[1], 10);
}

export function inferAcademicYear(batchYear: number): number {
  const now = new Date();
  const currentAcademicYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return Math.max(1, Math.min(4, currentAcademicYear - batchYear + 1));
}
```

## 4. Security & Reliability Rules
- **No External ERP Passwords:** Never collect, transmit, or store `kiit.ac.in` portal passwords.
- **Hidden Test Cases (`problem_hidden_tests.hidden_tests_json`)** must **never** be queried by the client. All `Submit` evaluations execute inside a server-side Lambda/Edge Function using the Supabase service role.
- **Clerk `sub` & Supabase RLS:** Every personal table (`user_profiles`, `submissions`, `user_progress`, `daily_streaks`) enforces `clerk_user_id = (auth.jwt() ->> 'sub')` via PostgreSQL Row Level Security.
- **Client Read-Only Progress:** `submissions`, `user_progress`, and `daily_streaks` allow `SELECT` only for clients; inserts/updates happen exclusively on the server after test verification.
- **RAG Guardrail:** System prompt enforces strict grounding:
  > *"Answer ONLY using the retrieved syllabus/rubric chunks. Cite the exact page or section. If the answer cannot be verified from the context, respond: 'I cannot verify this from the course material.'"*
