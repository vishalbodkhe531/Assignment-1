import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/features/auth/data";
export const instant = false;
export default async function DashboardPage() { const profile = await getCurrentProfile(); if (!profile) redirect("/login"); redirect(profile.role === "MANAGER" ? "/manager" : "/employee"); }
