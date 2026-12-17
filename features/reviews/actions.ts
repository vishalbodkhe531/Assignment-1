"use server";
import { revalidatePath } from "next/cache";
import { AuthorizationError } from "@/features/auth/types";
import { requireManager } from "@/features/auth/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reviewSchema } from "./validation";

export async function createReview(input: unknown) {
  const values = input as Record<string, unknown>;
  const parsed = reviewSchema.safeParse({ ...values, reviewMonth: typeof values.reviewMonth === "string" ? `${values.reviewMonth}-01` : values.reviewMonth });
  if (!parsed.success) return { ok: false, error: "Please complete every score and enter at least 20 characters of feedback." };
  try {
    const manager = await requireManager();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("monthly_reviews").insert({ employee_id: parsed.data.employeeId, manager_id: manager.id, review_month: parsed.data.reviewMonth, output_quality: parsed.data.outputQuality, attendance: parsed.data.attendance, teamwork: parsed.data.teamwork, comment: parsed.data.comment });
    if (error) return { ok: false, error: error.code === "23505" ? "A review already exists for this employee and month." : "Could not save the review. Please try again." };
    revalidatePath("/manager"); revalidatePath("/employee"); return { ok: true };
  } catch (error) {
    if (error instanceof AuthorizationError) return { ok: false, error: "You are not allowed to create reviews." };
    return { ok: false, error: "Could not save the review. Please try again." };
  }
}
