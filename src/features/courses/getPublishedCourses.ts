import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/lib/types";
import { mapCourse, type LmsCourseRow } from "@/features/courses/mapCourse";

const COURSE_SELECT_BASE = `
  id,
  slug,
  title,
  description,
  price_label,
  compare_at_price_label,
  level,
  sessions,
  rating,
  review_count,
  student_count,
  instructor_name,
  instructor_credentials,
  instructor_avatar_url,
  outcomes,
  lms_modules (
    id,
    title,
    sort_order,
    lms_lessons (
      id,
      slug,
      title,
      excerpt,
      duration_minutes,
      cover_image_url,
      sort_order
    )
  )
`;

const COURSE_SELECT_WITH_INSTRUCTORS = `
  id,
  slug,
  title,
  description,
  price_label,
  compare_at_price_label,
  level,
  sessions,
  rating,
  review_count,
  student_count,
  instructor_name,
  instructor_credentials,
  instructor_avatar_url,
  outcomes,
  included_benefits,
  lms_course_instructors (
    sort_order,
    lms_instructors (
      id,
      name,
      role,
      company,
      image_url
    )
  ),
  lms_modules (
    id,
    title,
    sort_order,
    lms_lessons (
      id,
      slug,
      title,
      excerpt,
      duration_minutes,
      cover_image_url,
      sort_order,
      instructor_id,
      lms_instructors (
        id,
        name,
        role,
        company,
        image_url
      )
    )
  )
`;

function isMissingInstructorsSchema(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("lms_course_instructors") ||
    lower.includes("included_benefits") ||
    lower.includes("instructor_id") ||
    lower.includes("lms_instructors") ||
    lower.includes("schema cache")
  );
}

export async function getPublishedCourses(): Promise<Course[]> {
  try {
    const supabase = await createClient();
    const primary = await supabase
      .from("lms_courses")
      .select(COURSE_SELECT_WITH_INSTRUCTORS)
      .eq("status", "published")
      .order("title");

    if (!primary.error) {
      return ((primary.data ?? []) as LmsCourseRow[]).map(mapCourse);
    }

    if (!isMissingInstructorsSchema(primary.error.message)) {
      console.warn("[lms] Could not load published courses:", primary.error.message);
      return [];
    }

    console.warn(
      "[lms] Instructors/benefits schema missing; falling back to base course select.",
      primary.error.message,
    );

    const fallback = await supabase
      .from("lms_courses")
      .select(COURSE_SELECT_BASE)
      .eq("status", "published")
      .order("title");

    if (fallback.error) {
      console.warn("[lms] Could not load published courses:", fallback.error.message);
      return [];
    }

    return ((fallback.data ?? []) as LmsCourseRow[]).map(mapCourse);
  } catch (error) {
    console.warn(
      "[lms] Could not load published courses:",
      error instanceof Error ? error.message : error,
    );
    return [];
  }
}

export async function getCourseBySlug(
  slug: string,
): Promise<Course | null> {
  try {
    const supabase = await createClient();
    const primary = await supabase
      .from("lms_courses")
      .select(COURSE_SELECT_WITH_INSTRUCTORS)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (!primary.error) {
      return primary.data ? mapCourse(primary.data as LmsCourseRow) : null;
    }

    if (!isMissingInstructorsSchema(primary.error.message)) {
      console.warn("[lms] Could not load course:", primary.error.message);
      return null;
    }

    console.warn(
      "[lms] Instructors/benefits schema missing; falling back to base course select.",
      primary.error.message,
    );

    const fallback = await supabase
      .from("lms_courses")
      .select(COURSE_SELECT_BASE)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (fallback.error) {
      console.warn("[lms] Could not load course:", fallback.error.message);
      return null;
    }

    return fallback.data ? mapCourse(fallback.data as LmsCourseRow) : null;
  } catch (error) {
    console.warn(
      "[lms] Could not load course:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
