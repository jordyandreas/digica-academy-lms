"use client";

import { motion, useReducedMotion } from "framer-motion";
import { InstructorPortrait } from "@/components/instructors/InstructorPortrait";
import type { CourseInstructorCard } from "@/lib/types";
import { cn } from "@/lib/utils";

type CourseInstructorsSectionProps = {
  instructors: CourseInstructorCard[];
};

export function CourseInstructorsSection({
  instructors,
}: CourseInstructorsSectionProps) {
  const reduceMotion = useReducedMotion();

  if (instructors.length === 0) return null;

  const gridClass =
    instructors.length === 1
      ? "mx-auto grid max-w-xs grid-cols-1"
      : instructors.length === 2
        ? "mx-auto grid max-w-2xl grid-cols-2 gap-8 sm:gap-10"
        : "grid grid-cols-2 gap-8 sm:gap-6 lg:grid-cols-4";

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
        delayChildren: reduceMotion ? 0 : 0.06,
      },
    },
  } as const;

  const cardVariants = {
    hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 260,
        damping: 24,
        mass: 0.65,
      },
    },
  } as const;

  return (
    <section>
      <motion.div
        className="mx-auto max-w-2xl space-y-3 text-center"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 260, damping: 24 }
        }
      >
        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Instructors
        </span>
        <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-900 md:text-xl">
          Meet your instructors
        </h2>
        <p className="text-sm text-zinc-500">
          Learn with practitioners who teach this course.
        </p>
      </motion.div>

      <motion.ul
        className={cn("mt-10", gridClass)}
        variants={containerVariants}
        initial={reduceMotion ? "show" : "hidden"}
        whileInView={reduceMotion ? undefined : "show"}
        viewport={{ once: true, margin: "-60px" }}
      >
        {instructors.map((instructor) => (
          <motion.li
            key={instructor.id}
            variants={cardVariants}
            className="group flex cursor-default flex-col items-center text-center"
          >
            <InstructorPortrait
              name={instructor.name}
              image={instructor.image}
              size="course"
            />
            <p className="mt-4 font-display text-sm font-semibold tracking-tight text-zinc-900 md:text-base">
              {instructor.name}
            </p>
            <span className="mt-2 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Instructor
            </span>
            {instructor.role ? (
              <p className="mt-2 text-xs font-medium text-primary md:text-sm">
                {instructor.role}
              </p>
            ) : null}
            {instructor.company ? (
              <p className="mt-0.5 text-xs font-medium text-zinc-600">
                {instructor.company}
              </p>
            ) : null}
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
