"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type {
  PracticeAssignment,
  PracticeAssignmentTask,
} from "@/lib/types";
import { CourseSetupGuideSection } from "@/components/course/CourseSetupGuideSection";
import { Button } from "@/components/ui/button";
import { resolveSetupGuideHref } from "@/features/practice-assignments/setupGuideUrl";
import { cn } from "@/lib/utils";
import Link from "next/link";

type PracticeAssignmentHubProps = {
  courseSlug: string;
  assignment: PracticeAssignment;
};

function BriefBlock({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  if (!body.trim()) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-600">
        {body}
      </p>
    </div>
  );
}

function HintDisclosure({ hint }: { hint: string }) {
  const [open, setOpen] = useState(false);
  if (!hint.trim()) return null;

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50/80">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium text-zinc-800"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Hint
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-zinc-500 transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      {open ? (
        <p className="whitespace-pre-wrap border-t border-zinc-200 px-3 py-3 text-sm leading-relaxed text-zinc-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function TaskSection({
  label,
  body,
  emphasize = false,
}: {
  label: string;
  body: string;
  emphasize?: boolean;
}) {
  if (!body.trim()) return null;

  return (
    <div
      className={cn(
        "space-y-2 border-l-2 pl-3.5 sm:pl-4",
        emphasize ? "border-primary" : "border-primary/35",
      )}
    >
      <p
        className={cn(
          "text-[11px] font-bold uppercase tracking-[0.14em]",
          emphasize ? "text-primary" : "text-primary/80",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "whitespace-pre-wrap text-sm leading-relaxed sm:text-[15px]",
          emphasize ? "font-medium text-zinc-900" : "text-zinc-600",
        )}
      >
        {body}
      </p>
    </div>
  );
}

function TaskCard({
  task,
  index,
}: {
  task: PracticeAssignmentTask;
  index: number;
}) {
  return (
    <li className="space-y-5 rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5">
      <p className="text-base font-semibold tracking-tight text-zinc-900 sm:text-lg">
        {index}. {task.title}
      </p>
      <TaskSection label="Context" body={task.context} />
      <TaskSection label="Question" body={task.question} emphasize />
      <TaskSection label="Why it matters" body={task.whyItMatters} />
      <HintDisclosure hint={task.hint} />
    </li>
  );
}

function QuestionGroup({
  heading,
  tasks,
  startIndex,
}: {
  heading: string;
  tasks: PracticeAssignmentTask[];
  startIndex: number;
}) {
  if (tasks.length === 0) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-zinc-900">{heading}</h2>
      <ol className="space-y-3">
        {tasks.map((task, offset) => (
          <TaskCard
            key={task.id}
            task={task}
            index={startIndex + offset}
          />
        ))}
      </ol>
    </section>
  );
}

export function PracticeAssignmentHub({
  courseSlug,
  assignment,
}: PracticeAssignmentHubProps) {
  const intermediate = assignment.tasks.filter(
    (task) => task.difficulty === "intermediate",
  );
  const advanced = assignment.tasks.filter(
    (task) => task.difficulty === "advanced",
  );
  const ungrouped = assignment.tasks.filter(
    (task) =>
      task.difficulty !== "intermediate" && task.difficulty !== "advanced",
  );
  const setupGuideHref = assignment.setupGuideUrl
    ? resolveSetupGuideHref(courseSlug, assignment.setupGuideUrl)
    : "";

  return (
    <div className="space-y-10">
      {setupGuideHref ? (
        <CourseSetupGuideSection
          title={assignment.setupGuideTitle}
          url={setupGuideHref}
          compact
        />
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900">Brief</h2>
        <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white/90 p-5 sm:p-6">
          <BriefBlock title="Background" body={assignment.background} />
          <BriefBlock title="Your mission" body={assignment.mission} />
          <BriefBlock
            title="Tables you’ll use most"
            body={assignment.tablesNote}
          />
          <BriefBlock title="Deliverables" body={assignment.deliverables} />
          {!assignment.background &&
          !assignment.mission &&
          !assignment.tablesNote &&
          !assignment.deliverables ? (
            <p className="text-sm leading-relaxed text-zinc-600">
              Self-paced practice — not graded. No mentor review or upload.
            </p>
          ) : null}
        </div>
      </section>

      <QuestionGroup
        heading="Intermediate questions"
        tasks={intermediate}
        startIndex={1}
      />
      <QuestionGroup
        heading="Advanced questions"
        tasks={advanced}
        startIndex={intermediate.length + 1}
      />
      <QuestionGroup
        heading="Questions"
        tasks={ungrouped}
        startIndex={intermediate.length + advanced.length + 1}
      />

      <section className="rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-zinc-900">
          Want live feedback?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          This practice is self-paced and not reviewed. For mentor sessions on a
          SQL case study, join the live Mini Bootcamp SQL.
        </p>
        <Button asChild className="mt-4">
          <Link href="/programs">Explore live programs</Link>
        </Button>
      </section>
    </div>
  );
}
