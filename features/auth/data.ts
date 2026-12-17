import "server-only";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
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
  if (profile.role !== "MANAGER") throw new AuthorizationError();
  return profile;
}
