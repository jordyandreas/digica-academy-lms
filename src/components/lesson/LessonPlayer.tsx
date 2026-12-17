"use client";

import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { CourseCompletionModal } from "@/components/lesson/CourseCompletionModal";
import { LessonCurriculum } from "@/components/lesson/LessonCurriculum";
import { LessonCheckQuiz } from "@/components/lesson/LessonCheckQuiz";
import { LessonTabbedPanel } from "@/components/lesson/LessonTabbedPanel";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import { LessonVideo } from "@/components/lesson/LessonVideo";
import { Button } from "@/components/ui/button";
import { useCourseAccess } from "@/features/courses/hooks/useCourseAccess";
import { useLessonProgress } from "@/features/progress/hooks/useLessonProgress";
import type { Course, Lesson, Module } from "@/lib/types";
import { buildLessonVideoIssueWhatsAppUrl } from "@/utils/admin-whatsapp";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ListCollapse, Lock, VideoOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

function CourseLessonHeader({
  showLessonExpand,
  onLessonExpand,
}: {
  showLessonExpand?: boolean;
  onLessonExpand?: () => void;
}) {
  return (
    <header className="glass-panel shrink-0 border-b border-zinc-200/80 px-6 py-4">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {showLessonExpand && onLessonExpand ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 text-zinc-600"
              onClick={onLessonExpand}
              aria-label="Expand lesson list"
            >
              <ListCollapse className="h-5 w-5" />
            </Button>
          ) : null}
        </div>
        <HeaderAuth variant="compact" />
      </div>
    </header>
  );
}

const MD_QUERY = "(min-width: 768px)";

function subscribeMd(callback: () => void) {
  const mq = window.matchMedia(MD_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMdSnapshot() {
  return window.matchMedia(MD_QUERY).matches;
}

function getServerMdSnapshot() {
  return false;
}

function useMediaMd() {
  return useSyncExternalStore(subscribeMd, getMdSnapshot, getServerMdSnapshot);
}

type LessonPlayerProps = {
  course: Course;
  lesson: Lesson;
  module: Module;
  canPlay: boolean;
};

export function LessonPlayer({
  course,
  lesson,
  module,
  canPlay,
}: LessonPlayerProps) {
  const reduceMotion = useReducedMotion();
  const isMd = useMediaMd();
  const { markLessonCompleted, isLessonCompleted } = useLessonProgress();
  const { markLessonVisited } = useCourseAccess();
  const [completionModalOpen, setCompletionModalOpen] = useState(false);
  const [markingComplete, setMarkingComplete] = useState(false);

  useEffect(() => {
    if (canPlay) markLessonVisited(lesson.id);
  }, [canPlay, lesson.id, markLessonVisited]);

  const handleMarkCompleted = () => {
    if (!canPlay || markingComplete) return;
    setMarkingComplete(true);
    void (async () => {
      try {
        const result = await markLessonCompleted({
          lessonId: lesson.id,
          courseId: course.id,
        });
        if (result?.courseJustCompleted) {
          setCompletionModalOpen(true);
        }
      } catch (error) {
        console.warn("[lms] Could not mark lesson completed:", error);
      } finally {
        setMarkingComplete(false);
      }
    })();
  };

  const completed = isLessonCompleted(lesson.id);
  const [lessonPanelOpen, setLessonPanelOpen] = useState(false);
  const [sidebarAnimated, setSidebarAnimated] = useState(false);

  useEffect(() => {
    setLessonPanelOpen(isMd);
  }, [isMd]);

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.25, ease: "easeOut" as const };

  const videoMissing = canPlay && !lesson.videoUrl;
  const videoIssueWhatsAppUrl = videoMissing
    ? buildLessonVideoIssueWhatsAppUrl({
        courseTitle: course.title,
        courseSlug: course.slug,
        lessonTitle: lesson.title,
        lessonSlug: lesson.slug,
        moduleTitle: module.title,
      })
    : null;

  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 md:hidden">
        <CourseLessonHeader
          showLessonExpand
          onLessonExpand={() => {
            setSidebarAnimated(true);
            setLessonPanelOpen((s) => !s);
          }}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row md:overflow-hidden">
        <LessonCurriculum
          course={course}
          currentLesson={lesson}
          panelOpen={lessonPanelOpen}
          onPanelOpenChange={(open) => {
            setSidebarAnimated(true);
            setLessonPanelOpen(open);
          }}
          desktopAnimate={sidebarAnimated}
        />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="hidden md:block">
            <CourseLessonHeader
              showLessonExpand={!lessonPanelOpen}
              onLessonExpand={() => {
                setSidebarAnimated(true);
                setLessonPanelOpen(true);
              }}
            />
          </div>
          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-4xl px-6 pb-8 pt-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={lesson.id}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
                  transition={transition}
                >
                  <div className="mb-8 flex items-center gap-4 sm:gap-5">
                    <Button
                      asChild
                      variant="outline"
                      size="icon"
                      className="h-11 w-11 shrink-0 rounded-full border-zinc-200/90 bg-white shadow-sm hover:bg-zinc-50"
                    >
                      <Link
                        href={`/courses/${course.slug}`}
                        aria-label="Back to course"
                      >
                        <ChevronLeft className="h-5 w-5 text-zinc-700" />
                      </Link>
                    </Button>
                    <div className="min-w-0 flex-1">
                      <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-[1.75rem]">
                        {lesson.title}
                      </h1>
                      <p className="mt-1.5 text-sm font-medium text-zinc-500">
                        {module.title}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    {canPlay && lesson.videoUrl ? (
                      <LessonVideo
                        videoUrl={lesson.videoUrl}
                        title={lesson.title}
                      />
                    ) : canPlay ? (
                      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-lg border border-zinc-200 bg-zinc-100 px-6 text-center">
                        <VideoOff
                          className="h-8 w-8 text-zinc-400"
                          aria-hidden
                        />
                        <p className="text-sm font-medium text-zinc-800">
                          Video isn’t available
                        </p>
                        <p className="max-w-sm text-sm text-zinc-600">
                          This lesson’s video is missing or the link isn’t
                          working. Message Digica on WhatsApp and we’ll sort it
                          out.
                        </p>
                        {videoIssueWhatsAppUrl ? (
                          <Button asChild size="sm">
                            <a
                              href={videoIssueWhatsAppUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Message on WhatsApp
                            </a>
                          </Button>
                        ) : null}
                      </div>
                    ) : (
                      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-lg border border-zinc-200 bg-zinc-100 px-6 text-center">
                        <Lock className="h-8 w-8 text-zinc-400" aria-hidden />
                        <p className="text-sm font-medium text-zinc-800">
                          This lesson is locked
                        </p>
                        <p className="max-w-sm text-sm text-zinc-600">
                          Buy this plan via WhatsApp. Digica activates recording
                          access on your account after payment. You can still
                          browse the outline.
                        </p>
                        <CoursePurchaseButton
                          courseTitle={course.title}
                          priceLabel={course.priceLabel}
                          tone="default"
                          size="sm"
                          className="mx-auto"
                        />
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/courses/${course.slug}`}>
                            Back to course
                          </Link>
                        </Button>
                      </div>
                    )}
                    <LessonCheckQuiz lessonId={lesson.id} enabled={canPlay} />
                    <LessonTabbedPanel
                      course={course}
                      lesson={lesson}
                      currentModule={module}
                      onMarkCompleted={handleMarkCompleted}
                      isCompleted={completed || markingComplete}
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>

      <CourseCompletionModal
        open={completionModalOpen}
        onOpenChange={setCompletionModalOpen}
        courseTitle={course.title}
      />
    </div>
  );
}
