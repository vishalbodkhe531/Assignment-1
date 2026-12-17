import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCurrentProfile } from "@/features/auth/data";

export default function DashboardPage() {
  return <Suspense fallback={null}><DashboardRedirect /></Suspense>;
}

async function DashboardRedirect() {
  // Supabase reads the session cookie. Keep this role redirect out of the
  // prerendered navigation shell so it always uses the requesting user's data.
  await connection();

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  redirect(profile.role === "MANAGER" ? "/manager" : "/employee");
  return null;
}
