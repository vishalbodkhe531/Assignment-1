import "server-only";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmployee, isManager } from "./authorization";
import { AuthorizationError, type Profile } from "./types";

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("profiles").select("id,email,full_name,role,manager_id").eq("id", user.id).single();
  if (error || !data) return null;
  return data as Profile;
});

export async function requireProfile() {
  const profile = await getCurrentProfile();
  if (!profile) throw new AuthorizationError("Please sign in to continue.");
  return profile;
}

export async function requireManager() {
  const profile = await requireProfile();
  if (!isManager(profile.role)) throw new AuthorizationError();
  return profile;
}

export async function requireEmployee() {
  const profile = await requireProfile();
  if (!isEmployee(profile.role)) throw new AuthorizationError();
  return profile;
}
