import type { SupabaseClient } from "@supabase/supabase-js";
import type { IssuedCertificate } from "@/features/certificates/types";

type CompletionRow = {
  id: string;
  course_id: string;
  completed_at: string;
  issued_at: string | null;
  certificate_storage_path: string | null;
  certificate_file_name: string | null;
  lms_courses: { title: string } | { title: string }[] | null;
};

function courseTitleFromJoin(
  join: CompletionRow["lms_courses"],
): string {
  if (!join) return "Course";
  if (Array.isArray(join)) return join[0]?.title?.trim() || "Course";
  return join.title?.trim() || "Course";
}

export async function getIssuedCertificates(
  supabase: SupabaseClient,
  userId: string,
): Promise<IssuedCertificate[]> {
  const { data, error } = await supabase
    .from("lms_course_completions")
    .select(
      "id, course_id, completed_at, issued_at, certificate_storage_path, certificate_file_name, lms_courses(title)",
    )
    .eq("user_id", userId)
    .eq("status", "issued")
    .not("certificate_storage_path", "is", null)
    .order("issued_at", { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as CompletionRow[])
    .filter((row) => Boolean(row.certificate_storage_path))
    .map((row) => ({
      id: row.id,
      courseId: row.course_id,
      courseTitle: courseTitleFromJoin(row.lms_courses),
      completedAt: row.completed_at,
      issuedAt: row.issued_at,
      certificateStoragePath: row.certificate_storage_path as string,
      certificateFileName: row.certificate_file_name,
    }));
}

export async function getIssuedCertificateIds(
  supabase: SupabaseClient,
  userId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("lms_course_completions")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "issued")
    .not("certificate_storage_path", "is", null);

  if (error) {
    throw error;
  }

  return (data ?? [])
    .map((row) => row.id)
    .filter((id): id is string => typeof id === "string");
}

export async function getIssuedCertificateCount(
  supabase: SupabaseClient,
  userId: string,
): Promise<number> {
  const ids = await getIssuedCertificateIds(supabase, userId);
  return ids.length;
}

export async function getIssuedCertificateForCourse(
  supabase: SupabaseClient,
  userId: string,
  courseId: string,
): Promise<IssuedCertificate | null> {
  const { data, error } = await supabase
    .from("lms_course_completions")
    .select(
      "id, course_id, completed_at, issued_at, certificate_storage_path, certificate_file_name, lms_courses(title)",
    )
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .eq("status", "issued")
    .not("certificate_storage_path", "is", null)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data?.certificate_storage_path) {
    return null;
  }

  const row = data as CompletionRow;
  const storagePath = row.certificate_storage_path;
  if (!storagePath) {
    return null;
  }

  return {
    id: row.id,
    courseId: row.course_id,
    courseTitle: courseTitleFromJoin(row.lms_courses),
    completedAt: row.completed_at,
    issuedAt: row.issued_at,
    certificateStoragePath: storagePath,
    certificateFileName: row.certificate_file_name,
  };
}
