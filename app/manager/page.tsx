import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { getCurrentProfile } from "@/features/auth/data";
import { getTeam } from "@/features/reviews/data";
import { ManagerDashboard } from "@/features/manager-dashboard/manager-dashboard";

export const instant = false;
export default async function ManagerPage() {
  const manager = await getCurrentProfile();
  if (!manager || manager.role !== "MANAGER") redirect("/dashboard");
  const team = await getTeam();
  return <main className="mx-auto max-w-7xl p-5 sm:p-8"><Brand /><div className="my-8"><p className="text-sm font-semibold text-indigo-700">Manager workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Monthly team check-ins</h1><p className="mt-2 text-slate-600">Welcome, {manager.full_name}. Capture clear, practical feedback for your direct reports.</p></div><ManagerDashboard team={team} /></main>;
}
