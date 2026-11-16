import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function ensureStudentProfile(
  supabase: SupabaseClient,
  user: User | null
) {
  if (!user) return;

  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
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
    });
    if (error) {
      console.warn(
        "[auth] Could not create student profile:",
        error.message,
      );
    }
    return;
  }

  // Trigger often creates the row without full_name; fill it when metadata has one.
  if (fullName && !existing.full_name?.trim()) {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", user.id);
    if (error) {
      console.warn(
        "[auth] Could not backfill profiles.full_name:",
        error.message,
      );
    }
  }
}
