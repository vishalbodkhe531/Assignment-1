# Crystal People (Lite) — Technical Overview

Crystal People is a Next.js 16 internal tool for monthly performance check-ins. Supabase Auth provides real email/password sessions; PostgreSQL stores profiles and one review per employee per month; Prisma owns the typed schema, migration, and deterministic demo seed.

## Security and data flow

`Browser → Supabase Auth cookie → Next.js protected page/action → Supabase Postgres RLS`

`profiles` links a Supabase Auth user to an `EMPLOYEE` or `MANAGER` role and a manager relationship. `monthly_reviews` stores the three 1–5 scores, comment, employee, manager, and review month. RLS lets employees read only reviews whose `employee_id` equals their Auth ID. Managers can read direct reports and insert a review only when they are its manager. Next.js repeats the role and input checks in every protected action/route; hiding a UI control is never relied on for authorization.

## Running it

1. Create a local `.env` file (never commit it) and set the Supabase URL, publishable key, Session pooler `DATABASE_URL`, service-role key, Gemini key, and model.
2. Run `npm run db:apply`, then `npm run db:seed`. The migration creates the tables, enables RLS, updates policies, and refreshes Supabase's schema cache. Run `npm run db:verify-rls` to check the seeded manager/employee isolation rules.
3. Add a Gemini Developer API key and an available free-tier text model to `GEMINI_API_KEY` and `GEMINI_MODEL`.
4. Run `npm run dev`. Demo manager: `manager@crystal.demo`; password: `CrystalDemo2026!`. Employees use `employee01@crystal.demo` through `employee20@crystal.demo` with the same password.

## AI choice

Gemini turns manager-provided scores and rough notes into an editable feedback draft with a strength, improvement focus, and next step. It is meaningful because it helps managers write more useful feedback, while the manager remains responsible for editing and saving the final comment. API keys stay server-only and AI output is not persisted independently.

## With more time

Add Playwright tests against a Supabase test project, review editing/audit history, email notifications, rate limiting, and manager analytics. Deploy the Next.js app to Vercel with the non-secret Supabase URL/key and server-only Gemini/database values configured there.
