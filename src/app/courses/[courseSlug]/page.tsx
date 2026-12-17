import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseBySlug } from "@/features/courses/getPublishedCourses";
import { userHasCourseAccess } from "@/features/courses/getLessonPlayback";
import { getPracticeAssignmentByCourseId } from "@/features/practice-assignments/getPracticeAssignment";
import { getPracticeAssignmentTeaserByCourseId } from "@/features/practice-assignments/getPracticeAssignmentTeaser";
import { resolveSetupGuideHref } from "@/features/practice-assignments/setupGuideUrl";
import { CourseOverviewBanner } from "@/components/course/CourseOverviewBanner";
import { CourseInstructorsSection } from "@/components/course/CourseInstructorsSection";
import { CourseLiveBootcampNote } from "@/components/course/CourseLiveBootcampNote";
import { CoursePracticeAssignmentSection } from "@/components/course/CoursePracticeAssignmentSection";
import { CourseSetupGuideSection } from "@/components/course/CourseSetupGuideSection";
import { CourseLessonCards } from "@/components/course/CourseLessonCards";
import { RegistrationWhatsAppFab } from "@/components/program/RegistrationWhatsAppFab";
import { Button } from "@/components/ui/button";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { ChevronLeft } from "lucide-react";
import { buildCourseHelpWhatsAppUrl } from "@/utils/admin-whatsapp";

/** Recorded DS course — no Final Project; soft upsell to live bootcamp. */
const LIVE_BOOTCAMP_NOTE_SLUGS = new Set(["data-science-end-to-end"]);

interface CoursePageProps {
  params: Promise<{ courseSlug: string }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseSlug } = await params;
  const course = await getCourseBySlug(courseSlug);

  if (!course) notFound();

  const hasAccess = await userHasCourseAccess(course.id);
  const practiceAssignment = hasAccess
    ? await getPracticeAssignmentByCourseId(course.id)
    : null;
  const practiceTeaser = hasAccess
    ? null
    : await getPracticeAssignmentTeaserByCourseId(course.id);

  const helpWhatsAppUrl = buildCourseHelpWhatsAppUrl({
    courseTitle: course.title,
    courseSlug: course.slug,
  });
  const showLiveBootcampNote = LIVE_BOOTCAMP_NOTE_SLUGS.has(course.slug);

  const setupGuideHref =
    practiceAssignment?.setupGuideUrl
      ? resolveSetupGuideHref(course.slug, practiceAssignment.setupGuideUrl)
      : "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-primary/5 to-white">
      <header className="glass-panel sticky top-0 z-10 border-b border-zinc-200/80 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Button asChild variant="ghost" size="sm" className="gap-2">
            <Link href="/courses">
              <ChevronLeft className="h-4 w-4" />
              Courses
            </Link>
          </Button>
          <HeaderAuth variant="compact" />
        </div>
      </header>
      <CourseOverviewBanner course={course} />
      <div className="mx-auto max-w-6xl space-y-12 px-6 py-10 pb-24">
        <CourseInstructorsSection instructors={course.instructors ?? []} />
        {hasAccess && setupGuideHref ? (
          <CourseSetupGuideSection
            title={practiceAssignment?.setupGuideTitle ?? "Set up BigQuery"}
            url={setupGuideHref}
          />
        ) : null}
        {!hasAccess && practiceTeaser?.hasSetupGuide ? (
          <CourseSetupGuideSection
            title={practiceTeaser.setupGuideTitle}
            locked
            courseTitle={course.title}
            priceLabel={course.priceLabel}
          />
        ) : null}
        {hasAccess && practiceAssignment ? (
          <CoursePracticeAssignmentSection
            courseSlug={course.slug}
            assignment={practiceAssignment}
          />
        ) : null}
        {!hasAccess && practiceTeaser ? (
          <CoursePracticeAssignmentSection
            locked
            title={practiceTeaser.title}
            taskCount={practiceTeaser.taskCount}
            courseTitle={course.title}
            priceLabel={course.priceLabel}
          />
        ) : null}
        {showLiveBootcampNote ? <CourseLiveBootcampNote /> : null}
        <CourseLessonCards course={course} />
      </div>
      <RegistrationWhatsAppFab href={helpWhatsAppUrl} />
    </div>
  );
}
