# 0001 · Phase 1 Foundation and Auth

**Status**: Assumed
**Date**: 2026-12-28
**Updated**: 2026-12-28 (migrated auth to Clerk and database to Supabase)
**Authorized by**: user, during /develop

## Owed decision
Clerk webhook provisioning for `user_profiles` and role assignment rules (`STUDENT` / `FACULTY`), Supabase Clerk Third-Party Auth JWT configuration, and Google SSO timing.

## Assumption built on
- **Frontend stack**: Vite, React 18+, TypeScript, Tailwind CSS v3, `react-router-dom`, `lucide-react`, `@clerk/clerk-react`, and `@supabase/supabase-js`. Dark mode tokens from `docs/DESIGN.md` (`#0B0F19` canvas, `#111827` surface, `border-white/10`, `#3B82F6` accent, red streak scale).
- **Authentication (`Clerk`)**: `<ClerkProvider>` wraps the app in `src/main.tsx` when `VITE_CLERK_PUBLISHABLE_KEY` is configured. Email/Password, OTP, and Google SSO are managed in Clerk. No Cognito or external ERP passwords.
- **Database (`Supabase PostgreSQL`)**: Defined in `supabase/migrations/0001_phase1_schema.sql` and documented in `docs/DATABASE_SCHEMA.md`. Seven tables (`user_profiles`, `folders`, `problems`, `problem_hidden_tests`, `submissions`, `user_progress`, `daily_streaks`) with strict RLS enforcing `auth.jwt() ->> 'sub'`. `problem_hidden_tests` has zero student access. `submissions`, `user_progress`, and `daily_streaks` are client read-only; writes occur server-side via the service role. `user_profiles` restricts client updates to benign fields via column-level grants.
- **Storage (`Amazon S3` via Amplify Gen 2)**: `amplify/storage/resource.ts` defines `syllabus-docs/*` (auth read, `FACULTY` write), `rubrics/*` (`FACULTY` only), and `answer-sheets/{entity_id}/*` (entity owner + `FACULTY` read).
- **Payment system**: Unchanged (no paywalls in the SIH build).
- **Domain parsing**: Dynamic `inferBatchYear` and `inferAcademicYear` helpers in `src/lib/academicYear.ts` with manual academic year fallback for non KIIT emails.
- **Timezone for `daily_streaks`**: `date` stored as `YYYY-MM-DD` local calendar date in `user_profiles.timezone` (default `Asia/Kolkata`).
- **Seed data**: `seed/dsa/arrays.json` contains 5 original Array problems, each with 3 sample tests, 5 hidden tests, `timeLimitMs`, `memoryLimitMb`, consistent in-place Python `-> None` signatures, and JSON input objects.

## Code area
- `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `.env.example`, `.gitignore`
- `supabase/migrations/0001_phase1_schema.sql`
- `amplify/backend.ts`, `amplify/storage/resource.ts`, `amplify/tsconfig.json`
- `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/lib/supabase.ts`, `src/lib/academicYear.ts`, `src/lib/mockData.ts`, `src/components/*`, `src/pages/*`
- `seed/dsa/arrays.json`
- `docs/DATABASE_SCHEMA.md`, `docs/UPCOMING_TASK.md`

## Requirements
- Scaffold Vite + React + TypeScript + Tailwind CSS with `docs/DESIGN.md` tokens.
- Use Clerk for authentication and Supabase PostgreSQL with RLS for the database.
- Keep payment policy unchanged (no paid paywalls in SIH build).
- Never expose `hidden_tests_json` on client queried `problems` records.
- Never prompt for, transmit, or store external college ERP passwords (`kiit.ac.in`).
- Build the 3 column dashboard shell with strictly `Status`, `Problem Title`, `Difficulty`, `Practice`, and `Hints`.
- Seed 5 original Array problems with 3 sample and 5 hidden tests in `seed/dsa/arrays.json`.
- Pass `npm run typecheck`, `npx tsc -p amplify/tsconfig.json --noEmit`, and `npm run build` with zero errors.

## Ratify
This decision was recorded by /develop, not deliberated. Run `/architect phase 1`
to deliberate and ratify it. Until then it stays flagged as an owed decision; it does not block marking the feature `done`.
