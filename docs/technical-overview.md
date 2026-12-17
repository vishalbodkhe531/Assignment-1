# Crystal People — Technical Documentation

## 1. Project overview

Crystal People is a lightweight internal tool for monthly performance check-ins at Crystal Group. It uses a single manager and 20 seeded employees to demonstrate a realistic performance-review workflow with strict data isolation.

The manager records one monthly review per direct report using three scores—Output Quality, Attendance, and Teamwork—and a written comment. Employees have a private read-only performance timeline. Gemini assists managers by drafting editable feedback from the selected scores and optional rough notes.

## 2. Architecture

```text
Browser
  │ Supabase Auth session cookie
  ▼
Next.js 16 application
  ├─ Proxy: redirects unauthenticated users
  ├─ Server pages/actions: validates role and input
  └─ Protected Gemini route: keeps the API key server-only
  │ authenticated JWT
  ▼
Supabase Postgres
  ├─ Row Level Security (final data-isolation layer)
  └─ Auth users + application profiles + monthly reviews
```

| Area | Technology | Purpose |
| --- | --- | --- |
| Front end | Next.js 16, React 19, Tailwind CSS | Responsive manager and employee dashboards |
| Authentication | Supabase Auth | Email/password sessions and secure cookies |
| Database | Supabase PostgreSQL | Profiles and monthly reviews |
| Schema/seed | Prisma 7 | Typed schema, SQL migration, deterministic demo seed |
| Validation | Zod | Server-side scores, month, and comment validation |
| AI | Gemini Developer API | Editable feedback drafting only |
| Deployment | Vercel | Next.js production hosting |

## 3. Data model

```text
auth.users (Supabase)
       │ 1:1
       ▼
profiles
  id, email, full_name, role, manager_id
       │ 1:many                 ▲
       └──────────────┐         │
                      ▼         │
               monthly_reviews ─┘
  employee_id, manager_id, review_month,
  output_quality, attendance, teamwork, comment
```

### `profiles`

- `id`: matches the Supabase Auth user ID.
- `role`: `MANAGER` or `EMPLOYEE`.
- `manager_id`: identifies an employee's direct manager.

### `monthly_reviews`

- Scores are database-constrained to integers from 1 to 5.
- `review_month` must be the first day of a month.
- A unique constraint on `(employee_id, review_month)` prevents duplicates.
- Comments must contain 20–2,000 non-whitespace characters.

## 4. RBAC and data isolation

Security is intentionally enforced in three layers:

1. **Route protection:** `proxy.ts` sends unauthenticated visitors to login.
2. **Server authorization:** every protected server action and AI route checks the session and role again.
3. **PostgreSQL RLS:** even a forged client request is restricted by the authenticated Supabase JWT.

| User | Profiles | Reviews |
| --- | --- | --- |
| Employee | Can read own profile only | Can read own reviews only; cannot create, edit, or delete |
| Manager | Can read own profile and direct reports | Can read managed reviews and insert only for current direct reports |
| Service role | Seed/setup only | Seed/setup only; never exposed to browser code |

The `npm run db:verify-rls` script signs in with actual seeded accounts and proves that cross-employee reads and employee review creation are denied.

## 5. Gemini design and safety

The manager sends only the three scores and optional notes to `POST /api/ai/feedback`. The route requires a manager session, validates the payload, calls Gemini, and returns a short suggestion containing a strength, improvement focus, and next step.

- The Gemini key is read only on the server.
- The output is placed in an editable manager text area.
- It is not auto-saved or stored separately.
- Gemini failures return a helpful manual-writing fallback.
- The current supported default is `gemini-3.5-flash-lite`.

## 6. Local setup

Create a local `.env` file. It is ignored by Git and must never be committed.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
DATABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

`DATABASE_URL` must use the Supabase **Session pooler** connection string.

```bash
npm install
npm run db:apply
npm run db:seed
npm run db:verify-rls
npm run ai:verify
npm run dev
```

The seed creates `manager@crystal.demo` plus `employee01@crystal.demo` through `employee20@crystal.demo`. All use `CrystalDemo2026!`.

## 7. Verification

```bash
npm run lint       # static analysis
npm test           # validation, role, and Gemini parsing tests
npm run build      # production build
npm run db:verify-rls
npm run ai:verify
```

The application has been verified for manager access, employee data isolation, duplicate-month rejection, employee timeline ordering, logout, route redirects, Gemini configuration, and production compilation.

## 8. Vercel deployment checklist

1. Import the connected GitHub repository into Vercel.
2. Add every `.env` variable above under **Project Settings → Environment Variables**. Use Production and Preview scopes as appropriate.
3. Keep `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, and `GEMINI_API_KEY` server-only; never prefix them with `NEXT_PUBLIC_`.
4. Deploy from the `master` branch.
5. After changing any environment variable, redeploy the project.

If Vercel reports an `ERESOLVE` error involving Vitest, update to the committed dependency lockfile that uses `@types/node` 22 or later. If Gemini reports an unavailable model, use `gemini-3.5-flash-lite` and redeploy.

## 9. With more time

- Add Playwright end-to-end tests against a separate Supabase test project.
- Add review editing with an immutable audit trail.
- Add email notifications when a review is saved.
- Add rate limiting and observability for the AI endpoint.
- Add manager-level aggregate analytics without weakening employee privacy.
