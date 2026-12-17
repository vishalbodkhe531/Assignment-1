import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { getCurrentProfile } from "@/features/auth/data";
export const instant = false;
export default async function EmployeePage() { const profile = await getCurrentProfile(); if (!profile) redirect("/login"); if (profile.role !== "EMPLOYEE") redirect("/manager"); return <main className="p-8"><Brand /><h1 className="mt-12 text-3xl font-semibold">My performance history</h1><p className="mt-2 text-slate-600">Signed in as {profile.full_name}. Your review timeline is loading.</p></main>; }
