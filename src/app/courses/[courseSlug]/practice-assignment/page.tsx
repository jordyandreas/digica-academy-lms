import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { CoursePurchaseButton } from "@/components/course/CoursePurchaseButton";
import { PracticeAssignmentHub } from "@/components/practice-assignment/PracticeAssignmentHub";
import { RegistrationWhatsAppFab } from "@/components/program/RegistrationWhatsAppFab";
import { Button } from "@/components/ui/button";
import { getCourseBySlug } from "@/features/courses/getPublishedCourses";
import { userHasCourseAccess } from "@/features/courses/getLessonPlayback";
import { getPracticeAssignmentByCourseId } from "@/features/practice-assignments/getPracticeAssignment";
import { getPracticeAssignmentTeaserByCourseId } from "@/features/practice-assignments/getPracticeAssignmentTeaser";
import { buildCourseHelpWhatsAppUrl } from "@/utils/admin-whatsapp";

interface PracticeAssignmentPageProps {
  params: Promise<{ courseSlug: string }>;
}

export default async function PracticeAssignmentPage({
  params,
}: PracticeAssignmentPageProps) {
  const { courseSlug } = await params;
  const course = await getCourseBySlug(courseSlug);
  if (!course) notFound();

  const hasAccess = await userHasCourseAccess(course.id);
  if (!hasAccess) {
    const teaser = await getPracticeAssignmentTeaserByCourseId(course.id);
    if (!teaser) {
      redirect(`/courses/${course.slug}`);
    }

    const helpWhatsAppUrl = buildCourseHelpWhatsAppUrl({
      courseTitle: course.title,
      courseSlug: course.slug,
    });

    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-primary/5 to-white">
        <header className="glass-panel sticky top-0 z-10 border-b border-zinc-200/80 px-6 py-4">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <Button asChild variant="ghost" size="sm" className="gap-2">
              <Link href={`/courses/${course.slug}`}>
                <ChevronLeft className="h-4 w-4" />
                {course.title}
              </Link>
            </Button>
            <HeaderAuth variant="compact" />
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-6 py-16 pb-24">
          <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center shadow-sm">
            <Lock
              className="mx-auto h-10 w-10 text-zinc-400"
              strokeWidth={1.5}
              aria-hidden
            />
            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-zinc-900">
              Practice assignment locked
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
              {teaser.title} is included with this course. Digica activates
              access on your account after payment.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <CoursePurchaseButton
                courseTitle={course.title}
                priceLabel={course.priceLabel}
                tone="default"
              />
              <Button asChild variant="outline" size="sm">
                <Link href={`/courses/${course.slug}`}>Back to course</Link>
              </Button>
            </div>
          </div>
        </main>

        <RegistrationWhatsAppFab href={helpWhatsAppUrl} />
      </div>
    );
  }

  const assignment = await getPracticeAssignmentByCourseId(course.id);
  if (!assignment) notFound();

  const helpWhatsAppUrl = buildCourseHelpWhatsAppUrl({
    courseTitle: course.title,
    courseSlug: course.slug,
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-primary/5 to-white">
      <header className="glass-panel sticky top-0 z-10 border-b border-zinc-200/80 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <Button asChild variant="ghost" size="sm" className="gap-2">
            <Link href={`/courses/${course.slug}`}>
              <ChevronLeft className="h-4 w-4" />
              {course.title}
            </Link>
          </Button>
          <HeaderAuth variant="compact" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-6 py-10 pb-24">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Practice assignment
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {assignment.title}
          </h1>
          <p className="text-sm text-zinc-500">
            Not graded · No upload · Portfolio practice
          </p>
        </header>

        <PracticeAssignmentHub
          courseSlug={course.slug}
          assignment={assignment}
        />
      </main>

      <RegistrationWhatsAppFab href={helpWhatsAppUrl} />
    </div>
  );
}
