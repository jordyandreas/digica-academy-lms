"use client";

import Image from "next/image";
import { Clock, Lock } from "lucide-react";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FALLBACK_COVER = "/images/placeholder/placeholder.webp";

type LockedLessonPreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
  priceLabel?: string | null;
  customOfferMessage?: string | null;
  lessonTitle: string;
  moduleTitle: string;
  lessonIndex: number;
  durationMinutes: number;
  excerpt: string;
  coverImage?: string;
};

export function LockedLessonPreviewModal({
  open,
  onOpenChange,
  courseTitle,
  priceLabel,
  customOfferMessage,
  lessonTitle,
  moduleTitle,
  lessonIndex,
  durationMinutes,
  excerpt,
  coverImage,
}: LockedLessonPreviewModalProps) {
  const cover = coverImage?.trim() || FALLBACK_COVER;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <div className="relative aspect-video w-full bg-zinc-100">
          <Image
            src={cover}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 512px) 100vw, 28rem"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-primary shadow-sm">
            Lesson {lessonIndex + 1}
          </span>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <DialogHeader className="space-y-2 text-left">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              {moduleTitle}
            </p>
            <DialogTitle className="text-xl leading-snug">{lessonTitle}</DialogTitle>
            <DialogDescription className="inline-flex items-center gap-1.5 text-sm text-zinc-500">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {durationMinutes} min
            </DialogDescription>
          </DialogHeader>

          {excerpt.trim() ? (
            <p className="text-sm leading-relaxed text-zinc-600">{excerpt}</p>
          ) : null}

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-3">
            <div className="flex gap-2.5">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden
              />
              <p className="text-sm leading-relaxed text-amber-950">
                Video and full lesson notes unlock after Digica activates your
                course access. You can still browse the outline.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-zinc-500">
              Get access to {courseTitle}
            </p>
            <CoursePurchaseButton
              courseTitle={courseTitle}
              priceLabel={priceLabel}
              customOfferMessage={customOfferMessage}
              tone="default"
              className="w-full justify-center"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
