import { createClient } from "@/lib/supabase/server";

export type PracticeAssignmentTeaser = {
  title: string;
  setupGuideTitle: string;
  hasSetupGuide: boolean;
  taskCount: number;
};

export async function getPracticeAssignmentTeaserByCourseId(
  courseId: string,
): Promise<PracticeAssignmentTeaser | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(
      "lms_practice_assignment_teaser",
      { p_course_id: courseId },
    );

    if (error) {
      console.warn(
        "[lms] Could not load practice assignment teaser:",
        error.message,
      );
      return null;
    }

    if (!data || typeof data !== "object") return null;

    const row = data as Record<string, unknown>;
    const title = typeof row.title === "string" ? row.title.trim() : "";
    if (!title) return null;

    return {
      title,
      setupGuideTitle:
        typeof row.setup_guide_title === "string" &&
        row.setup_guide_title.trim()
          ? row.setup_guide_title.trim()
          : "Set up BigQuery",
      hasSetupGuide: Boolean(row.has_setup_guide),
      taskCount:
        typeof row.task_count === "number" && Number.isFinite(row.task_count)
          ? row.task_count
          : 0,
    };
  } catch (error) {
    console.warn(
      "[lms] Could not load practice assignment teaser:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
