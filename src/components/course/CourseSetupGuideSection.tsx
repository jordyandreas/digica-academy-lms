import { ExternalLink, FileText, Lock } from "lucide-react";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CourseSetupGuideSectionProps = {
  title: string;
  /** Entitled learners only — omit or empty when locked. */
  url?: string;
  locked?: boolean;
  courseTitle?: string;
  priceLabel?: string | null;
  /** Tighter layout for practice hub reminder. */
  compact?: boolean;
  className?: string;
};

export function CourseSetupGuideSection({
  title,
  url,
  locked = false,
  courseTitle,
  priceLabel,
  compact = false,
  className,
}: CourseSetupGuideSectionProps) {
  const trimmedUrl = url?.trim() ?? "";
  if (!locked && !trimmedUrl) return null;

  return (
    <section
      aria-labelledby="setup-guide-heading"
      className={cn(
        "rounded-2xl border border-zinc-200/90 bg-white",
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6",
        locked && "border-zinc-200 bg-zinc-50/80",
        className,
      )}
    >
      <div
        className={cn(
          "flex gap-4",
          compact
            ? "flex-col sm:flex-row sm:items-center sm:justify-between"
            : "flex-col gap-5 sm:flex-row sm:items-start sm:justify-between",
        )}
      >
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2 text-primary">
            {locked ? (
              <Lock className="h-5 w-5 shrink-0" aria-hidden />
            ) : (
              <FileText className="h-5 w-5 shrink-0" aria-hidden />
            )}
            <p className="text-xs font-semibold uppercase tracking-wider">
              Get started
            </p>
          </div>
          <h2
            id="setup-guide-heading"
            className={cn(
              "font-display font-bold tracking-tight text-zinc-900",
              compact ? "text-lg" : "text-xl sm:text-2xl",
            )}
          >
            {title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-600">
            {locked
              ? "Included with this course after Digica activates your access."
              : compact
                ? "Need BigQuery ready before you start the case? Open the setup guide."
                : "Follow this guide before you watch lessons and query along. You’ll use the same setup for the practice case."}
          </p>
        </div>
        {locked ? (
          courseTitle ? (
            <CoursePurchaseButton
              courseTitle={courseTitle}
              priceLabel={priceLabel}
              tone="default"
              size="sm"
              className="shrink-0 self-start"
            />
          ) : (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
              <Lock className="h-3.5 w-3.5" aria-hidden />
              Locked
            </span>
          )
        ) : (
          <Button asChild className="shrink-0 self-start gap-2">
            <a href={trimmedUrl} target="_blank" rel="noopener noreferrer">
              Open guide
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </Button>
        )}
      </div>
    </section>
  );
}
