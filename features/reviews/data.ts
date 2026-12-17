import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireEmployee, requireManager } from "@/features/auth/data";

export type Review = { id: string; employee_id: string; review_month: string; output_quality: number; attendance: number; teamwork: number; comment: string; created_at: string };
export async function getTeam() { const manager = await requireManager(); const supabase = await createSupabaseServerClient(); const { data, error } = await supabase.from("profiles").select("id,full_name,email").eq("manager_id", manager.id).order("full_name"); if (error) throw error; return data ?? []; }
export async function getEmployeeReviews() { const profile = await requireEmployee(); const supabase = await createSupabaseServerClient(); const { data, error } = await supabase.from("monthly_reviews").select("id,employee_id,review_month,output_quality,attendance,teamwork,comment,created_at").eq("employee_id", profile.id).order("review_month", { ascending: false }); if (error) throw error; return (data ?? []) as Review[]; }
export async function getTeamReviews() { const manager = await requireManager(); const supabase = await createSupabaseServerClient(); const { data, error } = await supabase.from("monthly_reviews").select("id,employee_id,review_month,output_quality,attendance,teamwork,comment,created_at").eq("manager_id", manager.id).order("review_month", { ascending: false }); if (error) throw error; return (data ?? []) as Review[]; }
