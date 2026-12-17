import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { getCurrentProfile } from "@/features/auth/data";
import { getEmployeeReviews } from "@/features/reviews/data";
import { EmployeeDashboard } from "@/features/employee-dashboard/employee-dashboard";

export default function EmployeePage() {
  return <main className="mx-auto max-w-5xl p-5 sm:p-8"><header className="flex items-center justify-between gap-4"><Brand /><LogoutButton /></header><Suspense fallback={<EmployeeDashboardFallback />}><EmployeeWorkspace /></Suspense></main>;
}

async function EmployeeWorkspace() {
  await connection();

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "EMPLOYEE") redirect("/manager");

  const reviews = await getEmployeeReviews();

  return (
    <>
      <div className="my-8">
        <p className="text-sm font-semibold text-indigo-700">My performance</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Hello, {profile.full_name.split(" ")[0]}
        </h1>
        <p className="mt-2 text-slate-600">A private history of your monthly feedback and progress.</p>
      </div>
      <EmployeeDashboard reviews={reviews} />
    </>
  );
}

function EmployeeDashboardFallback() {
  return <div className="my-8 animate-pulse" aria-label="Loading your performance history"><div className="h-4 w-28 rounded bg-slate-200" /><div className="mt-3 h-9 w-64 max-w-full rounded bg-slate-200" /><div className="mt-8 h-80 rounded-2xl border border-slate-200 bg-white" /></div>;
}
