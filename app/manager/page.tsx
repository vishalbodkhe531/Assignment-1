import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { getCurrentProfile } from "@/features/auth/data";

export const instant = false;
export default async function ManagerPage() {
  const manager = await getCurrentProfile();
  if (!manager || manager.role !== "MANAGER") redirect("/dashboard");
  return <main className="p-8"><Brand /><h1 className="mt-12 text-3xl font-semibold">Manager workspace</h1><p className="mt-2 text-slate-600">Signed in as {manager.full_name}. Your team review workflow is loading.</p></main>;
}
