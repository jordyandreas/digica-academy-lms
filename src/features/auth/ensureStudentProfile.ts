import type { SupabaseClient, User } from "@supabase/supabase-js";
import { normalizePhoneForSubmit } from "@/utils/phone";

export async function ensureStudentProfile(
  supabase: SupabaseClient,
  user: User | null
) {
  if (!user) return;

  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const rawPhone =
    typeof user.user_metadata?.phone === "string"
      ? user.user_metadata.phone.trim()
      : "";
  const phone = rawPhone ? normalizePhoneForSubmit(rawPhone) : "";

  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();

  if (readError) {
    console.warn(
      "[auth] Could not read profile:",
      readError.message,
    );
    return;
  }

  // Never overwrite an existing admin role via LMS signup/sign-in.
  if (!existing) {
    const { error } = await supabase.from("profiles").insert({
      id: user.id,
      role: "student",
      ...(fullName ? { full_name: fullName } : {}),
      ...(phone ? { phone } : {}),
    });
    if (error) {
      console.warn(
        "[auth] Could not create student profile:",
        error.message,
      );
    }
    return;
  }

  // Trigger often creates the row without full_name/phone; fill from metadata.
  const updates: { full_name?: string; phone?: string } = {};
  if (fullName && !existing.full_name?.trim()) {
    updates.full_name = fullName;
  }
  if (phone && !existing.phone?.trim()) {
    updates.phone = phone;
  }

  if (Object.keys(updates).length === 0) return;

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id);
  if (error) {
    console.warn(
      "[auth] Could not backfill profile fields:",
      error.message,
    );
  }
}
