import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { PracticeAssignmentHub } from "@/components/practice-assignment/PracticeAssignmentHub";
import { RegistrationWhatsAppFab } from "@/components/program/RegistrationWhatsAppFab";
import { Button } from "@/components/ui/button";
import { getCourseBySlug } from "@/features/courses/getPublishedCourses";
import { getPracticeAssignmentByCourseId } from "@/features/practice-assignments/getPracticeAssignment";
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

        <PracticeAssignmentHub assignment={assignment} />
      </main>

      <RegistrationWhatsAppFab href={helpWhatsAppUrl} />
    </div>
  );
}
