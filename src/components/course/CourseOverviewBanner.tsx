"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import type { Course } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CourseProgress } from "@/app/courses/[courseSlug]/CourseProgress";
import { CertificateDownloadButton } from "@/components/certificates/CertificateDownloadButton";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import { useCourseIssuedCertificate } from "@/features/certificates/hooks/useCourseIssuedCertificate";
import { useCourse } from "@/features/courses/hooks/useCourse";
import { useCourseAccess } from "@/features/courses/hooks/useCourseAccess";
import { Check, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CourseOverviewBannerProps {
  course: Course;
}

export function CourseOverviewBanner({ course }: CourseOverviewBannerProps) {
  const reduceMotion = useReducedMotion();
  const { isPurchased, isLessonVisited } = useCourseAccess();
  const { totalLessons, completedCount, isLessonCompleted } = useCourse(course);
  const { certificate: issuedCertificate } = useCourseIssuedCertificate(
    course.id,
  );

  const purchased = isPurchased(course.slug);

  const lessonIds = useMemo(
    () => course.modules.flatMap((m) => m.lessons.map((l) => l.id)),
    [course.modules]
  );

  const started = useMemo(() => {
    if (!purchased || lessonIds.length === 0) return false;
    return lessonIds.some(
      (id) => isLessonVisited(id) || isLessonCompleted(id)
    );
  }, [
    purchased,
    lessonIds,
    isLessonVisited,
    isLessonCompleted,
  ]);

  const firstLesson = course.modules[0]?.lessons[0];
  const outcomes = course.outcomes?.length
    ? course.outcomes
    : [
        "Apply what you learn with practical, job-relevant exercises.",
        "Build confidence with a clear path from basics to real projects.",
      ];
  const includedBenefits = course.includedBenefits ?? [];

  const contentSpring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 220, damping: 26, mass: 0.8 };

  const listVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
        delayChildren: reduceMotion ? 0 : 0.15,
      },
    },
  } as const;

  const rowVariants = {
    hidden: reduceMotion
      ? { opacity: 1, x: 0 }
      : { opacity: 0, x: -12 },
    show: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 320, damping: 28 },
    },
  } as const;

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-zinc-800/40",
        "bg-linear-to-br from-primary to-secondary",
        "px-4 py-8 text-primary-foreground sm:px-6 md:py-12"
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-20">
        <div className="absolute -left-20 -top-20 h-48 w-48 rounded-full border border-primary-foreground/20" />
        <div className="absolute right-[-32px] top-6 h-40 w-40 rounded-full border border-primary-foreground/10" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="max-w-3xl space-y-5 md:space-y-6">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={contentSpring}
          >
            <Badge
              variant={course.level}
              className="border-primary-foreground/30 bg-primary-foreground/15 capitalize text-primary-foreground shadow-none"
            >
              {course.level}
            </Badge>
          </motion.div>

          <motion.div
            className="space-y-3"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...contentSpring, delay: reduceMotion ? 0 : 0.05 }}
          >
            <h1 className="font-display text-balance text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
              {course.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/80">
              {course.description}
            </p>
          </motion.div>

          <motion.p
            className="text-sm font-medium text-primary-foreground/90"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduceMotion ? 0 : 0.12 }}
          >
            {totalLessons} lesson{totalLessons === 1 ? "" : "s"}
            {purchased && started && (
              <span className="ml-2 font-normal text-primary-foreground/70">
                · {completedCount} completed
              </span>
            )}
          </motion.p>

          <AnimatePresence mode="wait">
            {purchased && started && totalLessons > 0 && (
              <motion.div
                key="progress"
                className="max-w-xl"
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.25 }}
              >
                <CourseProgress course={course} variant="onPrimary" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="border-t border-primary-foreground/20 pt-5 md:pt-6">
            <motion.h2
              className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/70"
              initial={reduceMotion ? false : { opacity: 0 }}
              whileInView={reduceMotion ? undefined : { opacity: 1 }}
              viewport={{ once: true }}
            >
              What you&apos;ll achieve
            </motion.h2>
            <motion.ul
              className="mt-3 space-y-2"
              variants={listVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-20px" }}
            >
              {outcomes.map((line) => (
                <motion.li
                  key={line}
                  variants={rowVariants}
                  className="group/row flex gap-2.5 text-xs text-primary-foreground/90 sm:text-sm"
                  whileHover={
                    reduceMotion
                      ? undefined
                      : { x: 4, transition: { type: "spring", stiffness: 400, damping: 28 } }
                  }
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground transition-colors group-hover/row:bg-primary-foreground/25 sm:h-5 sm:w-5">
                    <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
                  </span>
                  <span>{line}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {includedBenefits.length > 0 ? (
            <div className="border-t border-primary-foreground/20 pt-5 md:pt-6">
              <motion.h2
                className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/70"
                initial={reduceMotion ? false : { opacity: 0 }}
                whileInView={reduceMotion ? undefined : { opacity: 1 }}
                viewport={{ once: true }}
              >
                What&apos;s included
              </motion.h2>
              <motion.ul
                className="mt-3 space-y-2"
                variants={listVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-20px" }}
              >
                {includedBenefits.map((line) => (
                  <motion.li
                    key={line}
                    variants={rowVariants}
                    className="group/row flex gap-2.5 text-xs text-primary-foreground/90 sm:text-sm"
                    whileHover={
                      reduceMotion
                        ? undefined
                        : {
                            x: 4,
                            transition: { type: "spring", stiffness: 400, damping: 28 },
                          }
                    }
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground transition-colors group-hover/row:bg-primary-foreground/25 sm:h-5 sm:w-5">
                      <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
                    </span>
                    <span>{line}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          ) : null}

          <motion.div
            className="flex flex-col gap-2.5"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.2, ...contentSpring }}
          >
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {purchased ? (
                <>
                  {firstLesson ? (
                    <Button
                      asChild
                      size="default"
                      className="gap-2 bg-primary-foreground px-5 text-primary hover:bg-primary-foreground/90"
                    >
                      <Link
                        href={`/courses/${course.slug}/lesson/${firstLesson.slug}`}
                      >
                        <PlayCircle className="h-4 w-4" />
                        Start course
                      </Link>
                    </Button>
                  ) : null}
                  {issuedCertificate ? (
                    <CertificateDownloadButton
                      completionId={issuedCertificate.id}
                      storagePath={issuedCertificate.certificateStoragePath}
                      fileName={issuedCertificate.certificateFileName}
                      label="Download certificate"
                      size="default"
                      align="start"
                      className="border border-primary-foreground/40 bg-transparent px-5 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                      errorClassName="text-primary-foreground/90"
                    />
                  ) : null}
                </>
              ) : (
                <>
                  <CoursePurchaseButton
                    courseTitle={course.title}
                    priceLabel={course.priceLabel}
                  />
                  <div className="flex min-w-0 flex-col leading-tight">
                    {course.priceCompareLabel ? (
                      <span className="text-sm font-medium tabular-nums text-primary-foreground/45 line-through decoration-primary-foreground/35 sm:text-base">
                        {course.priceCompareLabel}
                      </span>
                    ) : null}
                    <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-primary-foreground sm:text-4xl">
                      {course.priceLabel ?? "—"}
                    </span>
                  </div>
                </>
              )}
            </div>
            <p className="text-xs text-primary-foreground/65">
              {purchased
                ? issuedCertificate
                  ? "Your e-certificate is ready. Download it here or from My Certificates."
                  : "Jump into the first lesson or pick one below."
                : "Chat Digica on WhatsApp to pay. Access is activated on your account after payment."}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
