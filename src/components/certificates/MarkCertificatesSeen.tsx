"use client";

import { useEffect } from "react";
import { markCertificatesSeen } from "@/features/certificates/seenCertificatesStorage";

/** Marks issued certificates as seen when the user opens My Certificates. */
export function MarkCertificatesSeen({ ids }: { ids: string[] }) {
  const key = [...ids].sort().join(",");

  useEffect(() => {
    if (!key) return;
    markCertificatesSeen(key.split(","));
  }, [key]);

  return null;
}
