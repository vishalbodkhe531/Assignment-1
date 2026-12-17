import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

const outputPath = resolve(process.cwd(), "docs", "Crystal-People-Technical-Documentation.docx");

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_1) {
  return new Paragraph({ text, heading: level, spacing: { before: 280, after: 120 } });
}

function paragraph(text: string, boldLead?: string) {
  return new Paragraph({
    spacing: { after: 100 },
    children: boldLead ? [new TextRun({ text: boldLead, bold: true }), new TextRun(text)] : [new TextRun(text)],
  });
}

function bullet(text: string) {
  return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 70 } });
}

function cell(text: string, bold = false) {
  return new TableCell({
    children: [new Paragraph({ children: [new TextRun({ text, bold })] })],
  });
}

function table(headers: string[], rows: string[][]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
      left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
      right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
    },
    rows: [
      new TableRow({ children: headers.map((header) => cell(header, true)) }),
      ...rows.map((row) => new TableRow({ children: row.map((value) => cell(value)) })),
    ],
  });
}

async function main() {
  const document = new Document({
    creator: "Crystal People",
    title: "Crystal People — Technical Documentation",
    description: "Implementation and technology documentation for the Crystal People assignment.",
    sections: [{
      properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 180 },
          children: [new TextRun({ text: "Crystal People (Lite)", bold: true, size: 40, color: "312E81" })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 360 },
          children: [new TextRun({ text: "Technical Documentation & Implementation Guide", size: 24, color: "475569" })],
        }),

        heading("1. Project Summary"),
        paragraph("Crystal People is a lightweight internal performance-review application built for Crystal Group. A manager creates one monthly review for each direct-report employee, and employees can privately view only their own feedback history. The application seeds one manager and 20 employees so the complete workflow can be demonstrated immediately."),
        paragraph("The manager scores Output Quality, Attendance, and Teamwork from 1–5, writes feedback, and can use Gemini to generate an editable draft. The employee dashboard shows latest scores and a chronological review timeline."),

        heading("2. Technology Stack"),
        table(["Technology", "How it is used"], [
          ["Next.js 16 + React 19", "Full-stack App Router application, server pages, protected server actions, and route handlers."],
          ["Tailwind CSS", "Simple responsive UI with reusable cards, buttons, badges, forms, and timeline patterns."],
          ["Supabase Auth", "Email/password authentication and browser/server session cookies."],
          ["Supabase PostgreSQL", "Stores profiles and monthly review data with Row Level Security policies."],
          ["Prisma 7", "Typed data schema, repeatable SQL migration command, and deterministic development seed."],
          ["Zod", "Validates review scores, review month, comments, and Gemini request payloads."],
          ["Gemini Developer API", "Creates an editable manager feedback suggestion using selected scores and rough notes."],
          ["Vercel", "Production deployment target for the Next.js application."],
        ]),

        heading("3. High-Level Architecture"),
        paragraph("Browser → Supabase Auth session cookie → Next.js protected page/server action/API route → Supabase Postgres with RLS."),
        bullet("The Next.js proxy redirects unauthenticated users to the login screen."),
        bullet("Protected server pages and actions obtain the user from the Supabase session and check the profile role."),
        bullet("Supabase RLS is the final data-isolation layer, so hidden UI controls are never used as security."),
        bullet("The Gemini API key is used only inside a protected server route and is never sent to the browser."),

        heading("4. Database Design"),
        table(["Table", "Important fields and rules"], [
          ["profiles", "Supabase Auth user ID, full name, email, MANAGER or EMPLOYEE role, and assigned manager ID."],
          ["monthly_reviews", "Employee ID, manager ID, month, three 1–5 scores, final comment, created/updated timestamps."],
        ]),
        bullet("A unique constraint on employee ID and review month guarantees one review per employee per month."),
        bullet("Database check constraints reject scores outside 1–5, non-month-start dates, and comments outside 20–2,000 characters."),
        bullet("The seed creates Jordan Morgan as manager and 20 named employees with three realistic historical reviews each."),

        heading("5. RBAC and Data Isolation"),
        table(["Role", "Database permissions"], [
          ["Employee", "Can read own profile and own reviews only. Cannot create, update, or delete reviews."],
          ["Manager", "Can read direct-report profiles and reviews. Can insert a review only for a current direct report and only as themselves."],
          ["Service role", "Used only by the local seed/setup process. It is never exposed in client-side code."],
        ]),
        paragraph("Authorization is repeated at three levels: proxy redirect, server-side role checks, and Postgres Row Level Security. The included `db:verify-rls` command signs in as real seeded accounts and confirms that an employee cannot read another employee’s data or create a review."),

        heading("6. Main Features Implemented"),
        bullet("Secure email/password login and logout using Supabase Auth."),
        bullet("Role-based dashboard routing for managers and employees."),
        bullet("Manager search, employee selection, monthly score controls, comments, validation, duplicate-month feedback, and review history."),
        bullet("Employee latest-score summary and private newest-first review timeline."),
        bullet("Gemini feedback co-pilot. The manager can edit every generated suggestion before saving."),
        bullet("Accessible feedback states, loading states, responsive layout, and reusable UI components."),

        heading("7. Gemini Implementation"),
        paragraph("The manager selects all three scores and optionally writes rough notes, then chooses Draft with Gemini. The protected `/api/ai/feedback` route validates the data with Zod and requests a concise response with a strength, improvement area, and practical next step."),
        paragraph("The response is placed in the editable feedback text area. It is not automatically saved and it is not stored separately. The current configured free-tier model is `gemini-3.5-flash-lite`; the project includes `npm run ai:verify` to validate the API configuration safely."),

        heading("8. Local Setup and Verification"),
        paragraph("Create a local `.env` file with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `GEMINI_MODEL=gemini-3.5-flash-lite`. The `DATABASE_URL` uses the Supabase Session pooler."),
        bullet("npm install"),
        bullet("npm run db:apply"),
        bullet("npm run db:seed"),
        bullet("npm run db:verify-rls"),
        bullet("npm run ai:verify"),
        bullet("npm run dev"),
        paragraph("Quality checks completed: `npm run lint`, `npm test` (8 tests), `npm run build`, `npm run db:verify-rls`, and `npm run ai:verify`."),

        heading("9. Demo Credentials"),
        table(["Account", "Email", "Password"], [
          ["Manager", "manager@crystal.demo", "CrystalDemo2026!"],
          ["Employee", "employee01@crystal.demo through employee20@crystal.demo", "CrystalDemo2026!"],
        ]),

        heading("10. Vercel Deployment"),
        bullet("Import the GitHub repository into Vercel and deploy the master branch."),
        bullet("Add all `.env` values in Vercel Project Settings → Environment Variables."),
        bullet("Keep DATABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and GEMINI_API_KEY server-only; do not use a NEXT_PUBLIC_ prefix."),
        bullet("Redeploy after every environment-variable change."),

        heading("11. Future Improvements"),
        bullet("Playwright end-to-end tests against a dedicated Supabase test project."),
        bullet("Review editing with immutable audit history."),
        bullet("Email notifications, manager analytics, and rate limiting for the AI route."),
      ],
    }],
  });

  await writeFile(outputPath, await Packer.toBuffer(document));
  console.log(`Created ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
