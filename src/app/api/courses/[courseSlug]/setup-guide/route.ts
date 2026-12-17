import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCourseBySlug } from "@/features/courses/getPublishedCourses";
import { userHasCourseAccess } from "@/features/courses/getLessonPlayback";
import { getPracticeAssignmentByCourseId } from "@/features/practice-assignments/getPracticeAssignment";

type RouteContext = {
  params: Promise<{ courseSlug: string }>;
};

const LOCAL_GUIDE_PATH = path.join(
  process.cwd(),
  "content",
  "guides",
  "bigquery-setup.pdf",
);

function isLocalBigQueryGuide(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed === "/guides/bigquery-setup.pdf" ||
    trimmed.endsWith("/guides/bigquery-setup.pdf") ||
    trimmed === "bigquery-setup.pdf" ||
    trimmed.endsWith("bigquery-setup.pdf")
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const { courseSlug } = await context.params;
  const course = await getCourseBySlug(courseSlug);
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const hasAccess = await userHasCourseAccess(course.id);
  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const assignment = await getPracticeAssignmentByCourseId(course.id);
  if (!assignment?.setupGuideUrl?.trim()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const storedUrl = assignment.setupGuideUrl.trim();

  if (!isLocalBigQueryGuide(storedUrl)) {
    // External guide: entitled learners may open the original URL.
    return NextResponse.redirect(storedUrl, 302);
  }

  try {
    const bytes = await readFile(LOCAL_GUIDE_PATH);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="bigquery-setup.pdf"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[lms] Failed to read setup guide PDF:", error);
    return NextResponse.json(
      { error: "Guide file unavailable" },
      { status: 500 },
    );
  }
}
