/**
 * Local setup guides are served through an entitlement-checked API route.
 * External URLs are returned as-is (only rendered for entitled learners).
 */
export function resolveSetupGuideHref(
  courseSlug: string,
  storedUrl: string,
): string {
  const trimmed = storedUrl.trim();
  if (!trimmed) return "";

  const isLocalBigQueryGuide =
    trimmed === "/guides/bigquery-setup.pdf" ||
    trimmed.endsWith("/guides/bigquery-setup.pdf") ||
    trimmed === "bigquery-setup.pdf" ||
    trimmed.endsWith("bigquery-setup.pdf");

  if (isLocalBigQueryGuide) {
    return `/api/courses/${encodeURIComponent(courseSlug)}/setup-guide`;
  }

  return trimmed;
}
