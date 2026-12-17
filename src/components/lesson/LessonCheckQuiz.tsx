"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getLessonQuiz } from "@/features/quizzes/getLessonQuiz";
import type { LessonQuizQuestion } from "@/features/quizzes/types";
import { cn } from "@/lib/utils";

type LessonCheckQuizProps = {
  lessonId: string;
  enabled: boolean;
};

type AnswerState = {
  selectedOptionId: string;
  isCorrect: boolean;
};

export function LessonCheckQuiz({ lessonId, enabled }: LessonCheckQuizProps) {
  const [questions, setQuestions] = useState<LessonQuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured() || !lessonId) {
      setQuestions([]);
      setAnswers({});
      setActiveIndex(0);
      setExpanded(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        const supabase = createClient();
        const next = await getLessonQuiz(supabase, lessonId);
        if (cancelled) return;
        setQuestions(next);
        setAnswers({});
        setActiveIndex(0);
        setExpanded(false);
      } catch (error) {
        console.warn("[lms] Could not load lesson quiz:", error);
        if (!cancelled) {
          setQuestions([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, lessonId]);

  if (!enabled || loading || questions.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, questions.length - 1);
  const question = questions[safeIndex];
  const answer = answers[question.id];
  const revealed = Boolean(answer);
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === questions.length - 1;
  const questionNumber = safeIndex + 1;

  const goPrev = () => {
    setActiveIndex((index) => Math.max(0, index - 1));
  };

  const goNext = () => {
    setActiveIndex((index) => Math.min(questions.length - 1, index + 1));
  };

  const selectOption = (optionId: string, isCorrect: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [question.id]: {
        selectedOptionId: optionId,
        isCorrect,
      },
    }));
  };

  return (
    <section
      aria-labelledby="lesson-check-heading"
      className="rounded-xl border border-primary/15 bg-gradient-to-br from-primary/5 via-white to-tertiary/5 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CircleHelp className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <h2
                id="lesson-check-heading"
                className="font-display text-lg font-semibold tracking-tight text-zinc-900"
              >
                Check your understanding
              </h2>
              <p className="text-sm text-zinc-600">
                {expanded
                  ? "Optional. Answer one question at a time — we’ll show the correct option and why."
                  : `${questions.length} optional question${questions.length === 1 ? "" : "s"} — expand to practice.`}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 text-zinc-600"
              aria-expanded={expanded}
              aria-controls="lesson-check-body"
              aria-label={expanded ? "Hide quiz" : "Show quiz"}
              onClick={() => setExpanded((value) => !value)}
            >
              <ChevronDown
                className={cn(
                  "h-5 w-5 transition-transform duration-200",
                  expanded && "rotate-180",
                )}
                aria-hidden
              />
            </Button>
          </div>
        </div>
      </div>

      {expanded ? (
        <>
          <p className="mt-4 text-xs font-medium tabular-nums text-zinc-500">
            Question {questionNumber} of {questions.length}
          </p>
          <div
            id="lesson-check-body"
            className="mt-3 rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5"
          >
        <p className="text-sm font-semibold text-zinc-900 sm:text-base">
          {questionNumber}. {question.prompt}
        </p>

        <div
          className="mt-3 space-y-2"
          role="radiogroup"
          aria-label={`Question ${questionNumber}`}
        >
          {question.options.map((option) => {
            const selected = answer?.selectedOptionId === option.id;
            const showAsCorrect = revealed && option.isCorrect;
            const showAsWrong = revealed && selected && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={revealed}
                onClick={() => selectOption(option.id, option.isCorrect)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                  !revealed &&
                    "border-zinc-200 bg-white hover:border-primary/40 hover:bg-primary/5",
                  revealed && "cursor-default",
                  showAsCorrect &&
                    "border-emerald-300 bg-emerald-50 text-emerald-950",
                  showAsWrong && "border-red-300 bg-red-50 text-red-950",
                  revealed &&
                    !showAsCorrect &&
                    !showAsWrong &&
                    "border-zinc-200 bg-zinc-50 text-zinc-600",
                )}
              >
                <span className="mt-0.5 shrink-0">
                  {showAsCorrect ? (
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-600"
                      aria-hidden
                    />
                  ) : showAsWrong ? (
                    <XCircle className="h-4 w-4 text-red-600" aria-hidden />
                  ) : (
                    <span
                      className={cn(
                        "mt-0.5 block h-4 w-4 rounded-full border",
                        selected
                          ? "border-primary bg-primary"
                          : "border-zinc-300",
                      )}
                      aria-hidden
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1 leading-relaxed">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        {revealed ? (
          <div className="mt-4 space-y-3">
            <p
              className={cn(
                "text-sm font-medium",
                answer?.isCorrect ? "text-emerald-700" : "text-red-700",
              )}
            >
              {answer?.isCorrect ? "Correct" : "Not quite"}
            </p>
            {question.explanation.trim() ? (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Why
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                  {question.explanation}
                </p>
              </div>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() =>
                setAnswers((prev) => {
                  const next = { ...prev };
                  delete next[question.id];
                  return next;
                })
              }
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Try again
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1"
          disabled={isFirst}
          onClick={goPrev}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Previous
        </Button>

        <div className="flex items-center gap-1.5" aria-hidden>
          {questions.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                index === safeIndex ? "bg-primary" : "bg-zinc-300",
              )}
              aria-label={`Go to question ${index + 1}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>

        <Button
          type="button"
          variant={revealed && !isLast ? "default" : "outline"}
          size="sm"
          className="gap-1"
          disabled={isLast}
          onClick={goNext}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
        </>
      ) : null}
    </section>
  );
}
