import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { getCurrentProfile } from "@/features/auth/data";
import { getTeam } from "@/features/reviews/data";
import { ManagerDashboard } from "@/features/manager-dashboard/manager-dashboard";

export default function ManagerPage() {
  return <main className="mx-auto max-w-7xl p-5 sm:p-8"><Brand /><Suspense fallback={<ManagerDashboardFallback />}><ManagerWorkspace /></Suspense></main>;
}

async function ManagerWorkspace() {
  await connection();

  const manager = await getCurrentProfile();
  if (!manager || manager.role !== "MANAGER") redirect("/dashboard");
  const team = await getTeam();
  return <><div className="my-8"><p className="text-sm font-semibold text-indigo-700">Manager workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Monthly team check-ins</h1><p className="mt-2 text-slate-600">Welcome, {manager.full_name}. Capture clear, practical feedback for your direct reports.</p></div><ManagerDashboard team={team} /></>;
}

function ManagerDashboardFallback() {
  return <div className="my-8 animate-pulse" aria-label="Loading manager workspace"><div className="h-4 w-32 rounded bg-slate-200" /><div className="mt-3 h-9 w-72 max-w-full rounded bg-slate-200" /><div className="mt-8 h-96 rounded-2xl border border-slate-200 bg-white" /></div>;
}
