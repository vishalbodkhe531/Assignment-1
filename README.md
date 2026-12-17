# Crystal People (Lite)

A Next.js, Supabase, Prisma, and Gemini prototype for monthly team performance check-ins.

## Setup

Create a local `.env` file (it is deliberately ignored by Git), add your Supabase and Gemini values, create a Supabase project, then run:

```bash
npm install
npm run db:apply
npm run db:seed
npm run db:verify-rls
npm run ai:verify
npm run dev
```

`DATABASE_URL` must be the Supabase **Session pooler** URL. `npm run db:apply` is safe to rerun and refreshes Supabase's schema cache. Run `npm run lint`, `npm test`, and `npm run build` before deployment. Deploy on Vercel and configure the same values from your local `.env` in Project Settings; never expose `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `GEMINI_API_KEY` to the browser.

Submission documents: [technical documentation](docs/technical-overview.md) and the [user guide](docs/user-guide.md).

Generate the submission-ready Word document with `npm run docs:generate`.
