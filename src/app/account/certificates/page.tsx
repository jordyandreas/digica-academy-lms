import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, ChevronLeft } from "lucide-react";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { CertificateDownloadButton } from "@/components/certificates/CertificateDownloadButton";
import { MarkCertificatesSeen } from "@/components/certificates/MarkCertificatesSeen";
import { Button } from "@/components/ui/button";
import { getIssuedCertificates } from "@/features/certificates/getIssuedCertificates";
import { formatDateDisplay } from "@/lib/date-utils";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function AccountCertificatesPage() {
  if (!isSupabaseConfigured()) {
    redirect("/");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  let certificates: Awaited<ReturnType<typeof getIssuedCertificates>> = [];
  let loadError: string | null = null;

  try {
    certificates = await getIssuedCertificates(supabase, user.id);
  } catch (error) {
    console.error("Failed to load certificates:", error);
    loadError = "Could not load your certificates. Please try again later.";
  }

  return (
    <div className="min-h-screen">
      <header className="glass-panel border-b border-zinc-200/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Button asChild variant="ghost" size="sm" className="gap-2 text-primary">
            <Link href="/">
              <ChevronLeft className="h-4 w-4" />
              Home
            </Link>
          </Button>
          <HeaderAuth variant="compact" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900">
            My Certificates
          </h1>
          <p className="mt-1 text-zinc-600">
            Download e-certificates for courses you have completed.
          </p>
        </div>

        {loadError ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </p>
        ) : certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/80 px-6 py-10 text-center">
            <Award
              className="mx-auto h-8 w-8 text-primary/70"
              strokeWidth={1.5}
              aria-hidden
            />
            <p className="mt-3 text-sm font-medium text-zinc-900">
              No certificates yet
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Finish all lessons in a course to become eligible. Digica prepares
              your e-certificate within 5–7 business days.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-5">
              <Link href="/courses">Browse courses</Link>
            </Button>
          </div>
        ) : (
          <>
            <MarkCertificatesSeen ids={certificates.map((c) => c.id)} />
            <ul className="space-y-3">
              {certificates.map((certificate) => (
                <li
                  key={certificate.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold text-zinc-900">
                      {certificate.courseTitle}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Completed{" "}
                      {formatDateDisplay(new Date(certificate.completedAt))}
                      {certificate.issuedAt
                        ? ` · Issued ${formatDateDisplay(new Date(certificate.issuedAt))}`
                        : null}
                    </p>
                    {certificate.certificateFileName ? (
                      <p className="truncate text-xs text-zinc-400">
                        {certificate.certificateFileName}
                      </p>
                    ) : null}
                  </div>
                  <CertificateDownloadButton
                    completionId={certificate.id}
                    storagePath={certificate.certificateStoragePath}
                    fileName={certificate.certificateFileName}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
