"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { createCertificateDownloadUrl } from "@/features/certificates/createCertificateDownloadUrl";
import { markCertificateSeen } from "@/features/certificates/seenCertificatesStorage";
import { cn } from "@/lib/utils";

interface CertificateDownloadButtonProps {
  /** Course completion id — marks the header badge as seen after download. */
  completionId?: string;
  storagePath: string;
  fileName?: string | null;
  label?: string;
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  errorClassName?: string;
  align?: "start" | "end";
}

export function CertificateDownloadButton({
  completionId,
  storagePath,
  fileName,
  label = "Download",
  size = "sm",
  className,
  errorClassName,
  align = "end",
}: CertificateDownloadButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setPending(true);
    setError(null);
    try {
      const supabase = createClient();
      const url = await createCertificateDownloadUrl(supabase, storagePath);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName?.trim() || "e-certificate.pdf";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (completionId) {
        markCertificateSeen(completionId);
      }
    } catch (downloadError) {
      console.error("Certificate download failed:", downloadError);
      setError("Could not download. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-1",
        align === "end" ? "items-end" : "items-start",
      )}
    >
      <Button
        type="button"
        size={size}
        className={cn("gap-1.5", className)}
        disabled={pending}
        onClick={() => void handleDownload()}
      >
        <Download className="h-3.5 w-3.5" aria-hidden />
        {pending ? "Preparing…" : label}
      </Button>
      {error ? (
        <p className={cn("text-xs text-red-600", errorClassName)}>{error}</p>
      ) : null}
    </div>
  );
}
