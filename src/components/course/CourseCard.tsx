"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  Presentation,
  Star,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { Course } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { useCourse } from "@/features/courses/hooks/useCourse";
import { useCourseAccess } from "@/features/courses/hooks/useCourseAccess";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AuthModal } from "@/components/auth/AuthModal";
import { PUBLIC_AUTH_ENABLED } from "@/constants/features";

const COURSE_IMAGES: Record<string, string> = {
  "data-analyst-python": "/images/courses/data-analyst-python.jpg",
  "data-analyst-sql-bigquery": "/images/courses/data-analyst-sql-bigquery.jpg",
  "data-science-end-to-end": "/images/courses/data-science-end-to-end.jpg",
};

const FALLBACK_COURSE_IMAGE = "/images/courses/data-analyst-python.jpg";

interface CourseCardProps {
  course: Course;
  /** Purchased / My courses: no price, “Continue learning” instead of enroll. */
  variant?: "default" | "enrolled";
}

export function CourseCard({ course, variant = "default" }: CourseCardProps) {
  const reduceMotion = useReducedMotion();
  const { progressPercent } = useCourse(course);
  const { isPurchased } = useCourseAccess();
  const { isLoggedIn } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const isEnrolled = variant === "enrolled" || isPurchased(course.slug);
  const imageSrc = COURSE_IMAGES[course.slug] ?? FALLBACK_COURSE_IMAGE;
  const sessionsLabel =
    typeof course.sessions === "number"
      ? `${course.sessions} Sessions`
      : null;

  const cardInner = (
    <Card className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition-all duration-200 hover:border-primary/25 hover:shadow-lg">
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-primary/5 sm:aspect-[16/9]">
        <Image
          src={imageSrc}
          alt=""
          fill
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        {sessionsLabel ? (
          <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/55 px-2.5 py-1 text-[11px] font-semibold text-primary shadow-[0_4px_16px_rgba(0,0,0,0.1)] backdrop-blur-md backdrop-saturate-150">
            {sessionsLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="line-clamp-2 min-h-[2.6em] text-[0.95rem] font-bold leading-snug tracking-tight text-zinc-900">
          {course.title}
        </h3>

        <div className="mt-3 mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-zinc-800">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Presentation
              className="h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden
            />
            <span className="truncate font-medium capitalize">
              {course.level}
            </span>
          </span>
          {typeof course.rating === "number" ? (
            <>
              <span className="text-zinc-400" aria-hidden>
                ·
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Star
                  className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400"
                  aria-hidden
                />
                <span className="truncate font-medium tabular-nums">
                  {course.rating.toFixed(1)}
                  {typeof course.reviewCount === "number" ||
                  typeof course.studentCount === "number"
                    ? ` (${
                        typeof course.studentCount === "number"
                          ? course.studentCount.toLocaleString()
                          : course.reviewCount
                      })`
                    : null}
                </span>
              </span>
            </>
          ) : null}
        </div>

        {isEnrolled || progressPercent > 0 ? (
          <div className="mt-1 space-y-1">
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>Progress</span>
              <span className="tabular-nums">{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="my-4 mt-auto h-px w-full bg-zinc-100" aria-hidden />

        <div
          className={
            isEnrolled
              ? "flex justify-end"
              : "flex items-center justify-between gap-3"
          }
        >
          {!isEnrolled ? (
            <div className="flex min-w-0 flex-col leading-tight">
              {course.priceCompareLabel ? (
                <span className="text-xs font-medium tabular-nums text-zinc-400 line-through">
                  {course.priceCompareLabel}
                </span>
              ) : null}
              <span className="text-lg font-bold tabular-nums text-primary">
                {course.priceLabel ?? "—"}
              </span>
            </div>
          ) : null}
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors group-hover:bg-primary/90">
            {isEnrolled ? "Continue" : "Enroll"}
            <ChevronRight className="h-3.5 w-3.5 opacity-90" aria-hidden />
          </span>
        </div>
      </div>
    </Card>
  );

  return (
    <motion.div
      className="h-full"
      whileHover={reduceMotion ? undefined : { y: -6, scale: 1.01 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 320, damping: 28 }
      }
    >
      <Link
        href={`/courses/${course.slug}`}
        className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        aria-label={
          isEnrolled
            ? `Continue learning ${course.title}`
            : `Enroll in ${course.title}`
        }
        onClick={(e) => {
          if (isEnrolled) return;
          if (isLoggedIn) return;
          if (!PUBLIC_AUTH_ENABLED) return;
          e.preventDefault();
          setAuthModalOpen(true);
        }}
      >
        {cardInner}
      </Link>

      {PUBLIC_AUTH_ENABLED ? (
        <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      ) : null}
    </motion.div>
  );
}
