"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const portraitSizes = {
  team: {
    frame: "h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36",
    sizes: "(max-width: 640px) 112px, (max-width: 768px) 128px, 144px",
  },
  lead: {
    frame: "h-44 w-44 md:h-52 md:w-52",
    sizes: "(max-width: 768px) 176px, 208px",
  },
  course: {
    frame: "h-28 w-28 sm:h-32 sm:w-32",
    sizes: "(max-width: 640px) 112px, 128px",
  },
} as const;

export type InstructorPortraitSize = keyof typeof portraitSizes;

export function InstructorPortrait({
  name,
  image,
  size = "team",
}: {
  name: string;
  image: string;
  size?: InstructorPortraitSize;
}) {
  const reduceMotion = useReducedMotion();
  const portrait = portraitSizes[size];

  return (
    <motion.div
      className="relative"
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -6,
              scale: 1.04,
            }
      }
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
    >
      <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-primary/20 via-secondary/25 to-tertiary/20 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative rounded-full bg-gradient-to-br from-primary via-secondary to-tertiary p-[3px] shadow-sm shadow-primary/15 transition-[box-shadow] duration-300 group-hover:shadow-lg group-hover:shadow-primary/25">
        <div className="overflow-hidden rounded-full bg-white p-[3px]">
          <div className={cn("relative overflow-hidden rounded-full", portrait.frame)}>
            <Image
              src={image}
              alt={name}
              fill
              sizes={portrait.sizes}
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
