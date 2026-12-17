import { createClient } from "@supabase/supabase-js";
import { loadProjectEnvironment } from "../prisma/load-environment";

loadProjectEnvironment();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const password = "CrystalDemo2026!";

if (!url || !publishableKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required.");
}

const supabaseUrl = url;
const supabasePublishableKey = publishableKey;

async function verifyRls() {
  const manager = createClient(supabaseUrl, supabasePublishableKey);
  const managerLogin = await manager.auth.signInWithPassword({ email: "manager@crystal.demo", password });
  if (managerLogin.error || !managerLogin.data.user) throw managerLogin.error ?? new Error("Manager login failed.");

  const { data: team, error: teamError } = await manager
    .from("profiles")
    .select("id")
    .eq("manager_id", managerLogin.data.user.id);

  if (teamError || !team || team.length !== 20) {
    throw teamError ?? new Error("Manager could not read all 20 direct reports.");
  }

  const employee = createClient(supabaseUrl, supabasePublishableKey);
  const employeeLogin = await employee.auth.signInWithPassword({ email: "employee01@crystal.demo", password });
  if (employeeLogin.error) throw employeeLogin.error;

  const otherEmployeeId = team[1].id;
  const crossProfile = await employee.from("profiles").select("id").eq("id", otherEmployeeId);
  if (crossProfile.error || (crossProfile.data?.length ?? 0) !== 0) {
    throw crossProfile.error ?? new Error("An employee could read another employee's profile.");
  }

  const crossReview = await employee.from("monthly_reviews").select("id").eq("employee_id", otherEmployeeId);
  if (crossReview.error || (crossReview.data?.length ?? 0) !== 0) {
    throw crossReview.error ?? new Error("An employee could read another employee's review.");
  }

  const deniedInsert = await employee.from("monthly_reviews").insert({
    employee_id: team[0].id,
    manager_id: managerLogin.data.user.id,
    review_month: "2030-01-01",
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
    comment: "This insert must be denied because employees cannot create reviews.",
  });

  if (deniedInsert.error?.code !== "42501") {
    throw deniedInsert.error ?? new Error("An employee review insert was unexpectedly allowed.");
  }

  console.log("RLS verification passed: manager access works; employee cross-reads and review creation are denied.");
}

verifyRls().catch((error) => {
  console.error(error);
  process.exit(1);
});
