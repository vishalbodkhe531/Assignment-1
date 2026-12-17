import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { getCurrentProfile } from "@/features/auth/data";
import { getEmployeeReviews } from "@/features/reviews/data";
import { EmployeeDashboard } from "@/features/employee-dashboard/employee-dashboard";
export const instant = false;
export default async function EmployeePage() { const profile = await getCurrentProfile(); if (!profile) redirect("/login"); if (profile.role !== "EMPLOYEE") redirect("/manager"); const reviews = await getEmployeeReviews(); return <main className="mx-auto max-w-5xl p-5 sm:p-8"><Brand /><div className="my-8"><p className="text-sm font-semibold text-indigo-700">My performance</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Hello, {profile.full_name.split(" ")[0]}</h1><p className="mt-2 text-slate-600">A private history of your monthly feedback and progress.</p></div><EmployeeDashboard reviews={reviews} /></main>; }
