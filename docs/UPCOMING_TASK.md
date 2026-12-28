# Upcoming Tasks (Immediate Sprint)

- [x] **Frontend Scaffold:** Scaffold Vite + React + TS + Tailwind with `docs/DESIGN.md` tokens (`package.json`, `tailwind.config.js`).
- [x] **Clerk + Supabase Packages:** Replace `aws-amplify` with `@clerk/clerk-react` and `@supabase/supabase-js`; wire `<ClerkProvider>` in `src/main.tsx` and JWT helper in `src/lib/supabase.ts`.
- [ ] **Clerk Dashboard Setup:** Create Clerk application, enable Email/OTP + Google SSO, add `VITE_CLERK_PUBLISHABLE_KEY` to `.env.local`, and configure Clerk webhook to sync `user_profiles`.
- [ ] **Supabase Migration Deploy:** Link Supabase project, configure Clerk Third-Party Auth JWT, add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` to `.env.local`, and apply `supabase/migrations/0001_phase1_schema.sql`.
- [x] **S3 Storage Setup (Config):** Define `amplify/storage/resource.ts` for `syllabus-docs/*`, `rubrics/*`, and `answer-sheets/{entity_id}/*`. *(Pending live deploy via `npx ampx sandbox`.)*
- [x] **Dashboard Shell:** Build Left Sidebar, Center Accordion, and Right Sticky Progress Ring using `docs/DESIGN.md`.
- [x] **Seed Data:** Draft 5 original Array problems + 3 sample & 5 hidden tests in `seed/dsa/arrays.json`.
