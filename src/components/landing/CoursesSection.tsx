"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { CourseCard } from "@/components/course/CourseCard";
import type { Course } from "@/lib/types";
import { Button } from "@/components/ui/button";

const FEATURED_COURSES_SLUGS = [
  "data-analyst-python",
  "data-analyst-sql-bigquery",
  "data-science-end-to-end",
];

type CoursesSectionProps = {
  courses: Course[];
  sectionId?: string;
  heading?: string;
  description?: string;
  showTagline?: boolean;
  /** When set, those courses are omitted (e.g. already enrolled). */
  excludeSlugs?: string[];
};

export default function CoursesSection({
  courses,
  sectionId = "courses",
  heading = "Explore our courses",
  description = "Self-paced video courses — learn SQL, Python, and data science anytime.",
  showTagline = true,
  excludeSlugs,
}: CoursesSectionProps) {
  const reduceMotion = useReducedMotion();
  const featuredCourses = (() => {
    const featured = courses.filter((c) =>
      FEATURED_COURSES_SLUGS.includes(c.slug)
    );
    return featured.length > 0 ? featured : courses.slice(0, 3);
  })();
  const excluded = new Set(excludeSlugs ?? []);
  const catalogCourses =
    excludeSlugs === undefined
      ? courses
      : courses.filter((c) => !excluded.has(c.slug));
  const visibleCourses =
    excludeSlugs === undefined
      ? featuredCourses
      : featuredCourses.filter((c) => !excluded.has(c.slug));
  const showSeeAll = catalogCourses.length > 3;

  if (visibleCourses.length === 0) {
    return null;
  }

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.04,
      },
    },
  } as const;

  const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 24,
        mass: 0.65,
      },
    },
  } as const;

  return (
    <section id={sectionId} className="px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <h2 className="font-display text-xl font-semibold tracking-tight text-zinc-900 md:text-2xl">
              {heading}
            </h2>
            {showTagline ? (
              <p className="shrink-0 pb-0.5 text-xs text-zinc-500">
                Self-paced · On-demand
              </p>
            ) : null}
          </div>
          <p className="max-w-lg text-sm text-zinc-600 md:text-[0.95rem]">
            {description}
          </p>
        </div>

        <motion.div
          className="grid gap-6 md:grid-cols-3"
          variants={containerVariants}
          initial={reduceMotion ? "show" : "hidden"}
          whileInView={reduceMotion ? undefined : "show"}
          viewport={reduceMotion ? undefined : { once: true, margin: "-80px" }}
        >
          {visibleCourses.map((course) => {
            return (
              <motion.div
                key={course.slug}
                className="h-full"
                variants={cardVariants}
              >
                <CourseCard course={course} />
              </motion.div>
            );
          })}
        </motion.div>

        {showSeeAll ? (
          <div className="flex justify-center pt-4">
            <Button asChild size="lg" variant="outline" className="rounded-full px-8">
              <Link href="/courses">See all courses</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

