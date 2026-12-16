import { createClient } from "@/lib/supabase/server";
import type {
  PracticeAssignment,
  PracticeAssignmentDifficulty,
  PracticeAssignmentTask,
} from "@/lib/types";

type TaskRow = {
  id: string;
  title: string;
  difficulty?: string | null;
  context?: string | null;
  question?: string | null;
  why_it_matters?: string | null;
  hint?: string | null;
  prompt?: string | null;
  sort_order: number | null;
};

type AssignmentRow = {
  id: string;
  course_id: string;
  title: string;
  intro?: string | null;
  background?: string | null;
  mission?: string | null;
  tables_note?: string | null;
  deliverables?: string | null;
  setup_guide_title?: string | null;
  setup_guide_url?: string | null;
  is_published: boolean;
  lms_practice_assignment_tasks?: TaskRow[] | null;
};

function asDifficulty(value: string | null | undefined): PracticeAssignmentDifficulty {
  return value === "advanced" ? "advanced" : "intermediate";
}

function mapTasks(rows: TaskRow[] | null | undefined): PracticeAssignmentTask[] {
  if (!rows?.length) return [];
  return [...rows]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((row) => ({
      id: row.id,
      title: row.title,
      difficulty: asDifficulty(row.difficulty),
      context: row.context?.trim() ?? "",
      question: (row.question ?? row.prompt)?.trim() ?? "",
      whyItMatters: row.why_it_matters?.trim() ?? "",
      hint: row.hint?.trim() ?? "",
    }));
}

function mapAssignment(row: AssignmentRow): PracticeAssignment {
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    background: row.background?.trim() || row.intro?.trim() || "",
    mission: row.mission?.trim() ?? "",
    tablesNote: row.tables_note?.trim() ?? "",
    deliverables: row.deliverables?.trim() ?? "",
    setupGuideTitle: row.setup_guide_title?.trim() || "Set up BigQuery",
    setupGuideUrl: row.setup_guide_url?.trim() ?? "",
    tasks: mapTasks(row.lms_practice_assignment_tasks),
  };
}

function isMissingSchema(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("lms_practice_assignments") ||
    lower.includes("lms_practice_assignment_tasks") ||
    lower.includes("schema cache")
  );
}

export async function getPracticeAssignmentByCourseId(
  courseId: string,
): Promise<PracticeAssignment | null> {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic LMS table
    const table = (supabase as any).from("lms_practice_assignments");

    const { data, error } = await table
      .select(
        "id, course_id, title, intro, background, mission, tables_note, deliverables, setup_guide_title, setup_guide_url, is_published, lms_practice_assignment_tasks(id, title, difficulty, context, question, why_it_matters, hint, prompt, sort_order)",
      )
      .eq("course_id", courseId)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      if (isMissingSchema(String(error.message ?? ""))) {
        console.warn(
          "[lms] Practice assignment schema missing; skipping.",
          error.message,
        );
        return null;
      }
      console.warn(
        "[lms] Could not load practice assignment:",
        error.message,
      );
      return null;
    }

    if (!data) return null;
    return mapAssignment(data as AssignmentRow);
  } catch (error) {
    console.warn(
      "[lms] Could not load practice assignment:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
