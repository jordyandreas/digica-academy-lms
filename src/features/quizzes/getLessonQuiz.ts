import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  LessonQuizOption,
  LessonQuizQuestion,
} from "@/features/quizzes/types";

type OptionRow = {
  id: string;
  label: string;
  is_correct: boolean;
  sort_order: number | null;
};

type QuestionRow = {
  id: string;
  prompt: string;
  explanation: string | null;
  sort_order: number | null;
  lms_lesson_quiz_options?: OptionRow[] | null;
};

export async function getLessonQuiz(
  supabase: SupabaseClient,
  lessonId: string,
): Promise<LessonQuizQuestion[]> {
  const { data, error } = await supabase
    .from("lms_lesson_quiz_questions")
    .select(
      "id, prompt, explanation, sort_order, lms_lesson_quiz_options(id, label, is_correct, sort_order)",
    )
    .eq("lesson_id", lessonId)
    .order("sort_order", { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as QuestionRow[]).map((question) => {
    const options: LessonQuizOption[] = [...(question.lms_lesson_quiz_options ?? [])]
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((option) => ({
        id: option.id,
        label: option.label,
        isCorrect: Boolean(option.is_correct),
      }));

    return {
      id: question.id,
      prompt: question.prompt,
      explanation: question.explanation?.trim() ?? "",
      options,
    };
  });
}
