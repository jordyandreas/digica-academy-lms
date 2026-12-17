import Link from "next/link";
import { ClipboardList, Lock } from "lucide-react";
import type { PracticeAssignment } from "@/lib/types";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import { Button } from "@/components/ui/button";

type UnlockedProps = {
  locked?: false;
  courseSlug: string;
  assignment: PracticeAssignment;
};

type LockedProps = {
  locked: true;
  title: string;
  taskCount?: number;
  courseTitle: string;
  priceLabel?: string | null;
};

type CoursePracticeAssignmentSectionProps = UnlockedProps | LockedProps;

export function CoursePracticeAssignmentSection(
  props: CoursePracticeAssignmentSectionProps,
) {
  if (props.locked) {
    const { title, taskCount = 0, courseTitle, priceLabel } = props;
    return (
      <section
        aria-labelledby="practice-assignment-heading"
        className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Lock className="h-5 w-5 shrink-0" aria-hidden />
              <p className="text-xs font-semibold uppercase tracking-wider">
                Practice
              </p>
            </div>
            <h2
              id="practice-assignment-heading"
              className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            >
              {title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              SQL practice case included with this course. Unlock after Digica
              activates your access.
            </p>
            {taskCount > 0 ? (
              <ul className="flex flex-wrap gap-3 text-xs text-zinc-500 sm:text-sm">
                <li className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1">
                  {taskCount} question{taskCount === 1 ? "" : "s"}
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1">
                  Locked
                </li>
              </ul>
            ) : null}
          </div>

          <CoursePurchaseButton
            courseTitle={courseTitle}
            priceLabel={priceLabel}
            tone="default"
            className="shrink-0 self-start"
          />
        </div>
      </section>
    );
  }

  const { courseSlug, assignment } = props;
  const taskCount = assignment.tasks.length;

  return (
    <section
      aria-labelledby="practice-assignment-heading"
      className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/5 via-white to-tertiary/5 p-6 sm:p-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <ClipboardList className="h-5 w-5 shrink-0" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">
              Practice
            </p>
          </div>
          <h2
            id="practice-assignment-heading"
            className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
          >
            {assignment.title}
          </h2>
          <div className="max-w-2xl space-y-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
            <p>
              {assignment.mission.trim() ||
                "Use SQL to answer six story-driven questions. Each answer should include a query and a one-paragraph insight."}
            </p>
            <p>
              Build work you can use in a portfolio. Not graded — no upload or
              mentor review.
            </p>
          </div>
          {taskCount > 0 ? (
            <ul className="flex flex-wrap gap-3 text-xs text-zinc-500 sm:text-sm">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1">
                {taskCount} question{taskCount === 1 ? "" : "s"}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1">
                Intermediate + Advanced
              </li>
            </ul>
          ) : null}
        </div>

        <Button asChild className="shrink-0 self-start">
          <Link href={`/courses/${courseSlug}/practice-assignment`}>
            Open assignment
          </Link>
        </Button>
      </div>
    </section>
  );
}
