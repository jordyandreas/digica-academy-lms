import type { User } from "@supabase/supabase-js";
import type { StudentProfile } from "@/features/profile/types";

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Prefer saved profile name, then auth metadata from signup.
 * Does not fall back to email local-part (that is not a full name).
 */
export function resolveFullName(
  user: User | null | undefined,
  profile?: StudentProfile | null,
): string {
  if (!user) {
    return asTrimmedString(profile?.full_name);
  }

  const metadata = user.user_metadata ?? {};

  return (
    asTrimmedString(profile?.full_name) ||
    asTrimmedString(metadata.full_name) ||
    asTrimmedString(metadata.name) ||
    ""
  );
}
