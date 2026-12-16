import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Soft upsell when a recorded course has no Final Project / mentoring. */
export function CourseLiveBootcampNote() {
  return (
    <section
      aria-labelledby="live-bootcamp-note-heading"
      className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/5 via-white to-tertiary/5 p-6 sm:p-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Users className="h-5 w-5 shrink-0" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-wider">
              Prefer guided practice?
            </p>
          </div>
          <h2
            id="live-bootcamp-note-heading"
            className="font-display text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl"
          >
            No Final Project on this course
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            This is a self-paced recording — there&apos;s no Final Project or
            mentoring here. Want a guided capstone with mentor sessions? Join
            the live Data Science Bootcamp.
          </p>
        </div>

        <Button asChild className="shrink-0 self-start">
          <Link href="/programs">Explore live bootcamp</Link>
        </Button>
      </div>
    </section>
  );
}
