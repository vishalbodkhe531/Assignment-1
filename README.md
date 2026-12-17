# Crystal People (Lite)

A Next.js, Supabase, Prisma, and Gemini prototype for monthly team performance check-ins.

## Setup

Copy `.env.example` to `.env.local`, create a Supabase project, apply the SQL migration from `prisma/migrations`, then run:

```bash
npm install
npm run db:seed
npm run dev
```

Run `npm run lint`, `npm test`, and `npm run build` before deployment. Deploy on Vercel and configure every `.env.example` value in Project Settings; never expose `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `GEMINI_API_KEY` to the browser.

See [technical overview](docs/technical-overview.md) for the architecture, RBAC policies, test credentials, AI rationale, and deployment checklist.
