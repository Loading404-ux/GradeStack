# 0002 · Phase 2 RAG Answer Sheet Analyzer

**Status**: Assumed
**Date**: 2026-12-28
**Authorized by**: user, during /develop

## Owed decision
Vector store choice (Supabase `pgvector` vs Amazon Bedrock Knowledge Bases), embedding model dimensions, OCR pipeline runtime (AWS Lambda vs Supabase Edge Function), and PDF chunk size/overlap tuning.

## Assumption built on
- **Vector store**: **Supabase `pgvector`** inside the existing PostgreSQL database so Phase 2 stays unified with Clerk JWT RLS policies and avoids provisioning a separate Bedrock KB cluster for the SIH build.
- **Embedding dimension**: `vector(768)` (matches Gemini `text-embedding-004`).
- **S3 storage prefixes**: Reuse existing [amplify/storage/resource.ts](../../amplify/storage/resource.ts) prefixes: `syllabus-docs/*` (auth read, `FACULTY` write), `rubrics/*` (`FACULTY` only), and `answer-sheets/{entity_id}/*` (owner + `FACULTY` read).
- **OCR & Evaluation model**: **Gemini 2.5 Flash** Vision OCR + grounded rubric evaluation with strict system prompt lock: *"Answer ONLY using the retrieved syllabus/rubric chunks. Cite the exact page or section. If the answer cannot be verified from the context, respond: 'I cannot verify this from the course material.'"*
- **Security**: `answer_evaluations` is client read-only under RLS; only server-side evaluation workers (using the Supabase service role) insert grading results. Rubrics are never readable by students.
- **UI**: Interactive `/analyzer` page with Student upload + line-by-line citation report view and Faculty syllabus/rubric upload view using local preview data until live Gemini/S3 credentials are connected.

## Code area
- `supabase/migrations/0002_phase2_rag_analyzer.sql`
- `src/lib/ragContract.ts`
- `src/pages/AnalyzerPage.tsx`
- `src/App.tsx`
- `docs/DATABASE_SCHEMA.md`

## Requirements
- Enable `pgvector` and create `course_documents`, `document_chunks`, and `answer_evaluations` tables with RLS enforcing Clerk JWT `sub`.
- Restrict `rubrics` document rows and `document_chunks` for rubrics strictly to `FACULTY` and server service role.
- Enforce the exact grounding lock string *"I cannot verify this from the course material."* in the evaluation contract and UI.
- Build the `/analyzer` page matching `docs/DESIGN.md` dark mode tokens (`#070B14`, `#0D1321`, `#3B82F6`).
- Pass `npm run typecheck` and `npm run build` with zero errors.

## Ratify
This decision was recorded by /develop, not deliberated. Run `/architect phase 2`
to deliberate and ratify it. Until then it stays flagged as an owed decision; it does not block marking the feature `done`.
