# Crystal People — User Guide

Crystal People is an internal monthly performance-review tool for Crystal Group. Managers create one review per employee per month. Employees can view only their own performance history.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Manager | `manager@crystal.demo` | `CrystalDemo2026!` |
| Employee 1 | `employee01@crystal.demo` | `CrystalDemo2026!` |
| Employee 2–20 | `employee02@crystal.demo` to `employee20@crystal.demo` | `CrystalDemo2026!` |

## Manager workflow

1. Open the application and select **Manager sign in**.
2. Sign in with the manager demo account.
3. Use the team search to choose a direct report.
4. Select a review month and rate **Output quality**, **Attendance**, and **Teamwork** from 1 to 5.
5. Write feedback in the manager feedback field, or enter a few rough notes and select **Draft with Gemini**.
6. Review and edit the Gemini suggestion. It is a draft only; nothing is saved automatically.
7. Select **Save monthly review**. The review appears in the selected employee's history and on that employee's private dashboard.

Only one review can be saved for an employee and month. The application clearly reports a duplicate-month attempt without changing existing data.

## Employee workflow

1. Select **Sign out** from the manager account.
2. Sign in with any `employee01`–`employee20` demo email.
3. The employee dashboard displays the latest score summary and a newest-first timeline of manager feedback.
4. Select **Sign out** when finished.

Employees have no control for creating or editing reviews. They cannot access another employee's profile, history, or feedback by changing a URL.

## Gemini feedback drafting

The Gemini co-pilot helps a manager turn scores and rough notes into a concise feedback draft with:

- a specific strength;
- one improvement focus; and
- one practical next step.

The manager remains responsible for the final wording. Generated text stays in the editable form field and is not stored separately from the manager's final saved comment.

If drafting is unavailable, the manager can continue by writing feedback manually. The most common deployment issue is an unavailable model; use `gemini-3.5-flash-lite` in `GEMINI_MODEL` and run `npm run ai:verify` locally to validate configuration.
