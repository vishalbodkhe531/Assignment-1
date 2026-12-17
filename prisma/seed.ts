import { createClient } from "@supabase/supabase-js";
import { loadProjectEnvironment } from "./load-environment";

loadProjectEnvironment();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey)
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for seeding.",
  );

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const password = "CrystalDemo2026!";
const names = [
  "Aarav Shah",
  "Maya Patel",
  "Rohan Mehta",
  "Ishita Rao",
  "Kabir Kapoor",
  "Ananya Iyer",
  "Vihaan Nair",
  "Diya Menon",
  "Arjun Sethi",
  "Meera Joshi",
  "Reyansh Gupta",
  "Sana Khan",
  "Aditya Roy",
  "Nisha Verma",
  "Kunal Bhat",
  "Tara Malhotra",
  "Siddharth Das",
  "Aisha Singh",
  "Dev Mallick",
  "Priya Kulkarni",
];

async function ensureUser(email: string, fullName: string) {
  const { data: listed, error: listError } =
    await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;
  const existing = listed.users.find((user) => user.email === email);
  if (existing) return existing;
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user)
    throw error ?? new Error(`Could not create ${email}`);
  return data.user;
}

async function main() {
  const manager = await ensureUser("manager@crystal.demo", "Jordan Morgan");
  const { error: managerError } = await supabase
    .from("profiles")
    .upsert({
      id: manager.id,
      email: manager.email,
      full_name: "Jordan Morgan",
      role: "MANAGER",
      manager_id: null,
    });
  if (managerError) throw managerError;
  const employeeIds: string[] = [];
  for (const [index, fullName] of names.entries()) {
    const email = `employee${String(index + 1).padStart(2, "0")}@crystal.demo`;
    const user = await ensureUser(email, fullName);
    employeeIds.push(user.id);
    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        email,
        full_name: fullName,
        role: "EMPLOYEE",
        manager_id: manager.id,
      });
    if (error) throw error;
  }
  const months = ["2026-09-01", "2026-10-01", "2026-11-01"];
  const reviews = employeeIds.flatMap((employeeId, employeeIndex) =>
    months.map((review_month, monthIndex) => ({
      employee_id: employeeId,
      manager_id: manager.id,
      review_month,
      output_quality: 3 + ((employeeIndex + monthIndex) % 3),
      attendance: 3 + ((employeeIndex * 2 + monthIndex) % 3),
      teamwork: 3 + ((employeeIndex + monthIndex * 2) % 3),
      comment:
        "A thoughtful month with consistent contribution to the team. Keep building on clear communication and focus on one measurable improvement next month.",
    })),
  );
  const { error: reviewError } = await supabase
    .from("monthly_reviews")
    .upsert(reviews, { onConflict: "employee_id,review_month" });
  if (reviewError) throw reviewError;
  console.log(
    `Seeded Jordan Morgan and ${names.length} employees. Demo password: ${password}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
