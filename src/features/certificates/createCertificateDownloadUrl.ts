import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "lms-certificates";
const SIGNED_URL_TTL_SECONDS = 60 * 10;

export async function createCertificateDownloadUrl(
  supabase: SupabaseClient,
  storagePath: string,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    throw error ?? new Error("Failed to create download link.");
  }

  return data.signedUrl;
}
