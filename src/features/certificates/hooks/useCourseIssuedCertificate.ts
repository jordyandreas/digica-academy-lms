"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getIssuedCertificateForCourse } from "@/features/certificates/getIssuedCertificates";
import type { IssuedCertificate } from "@/features/certificates/types";

export function useCourseIssuedCertificate(courseId: string | null | undefined) {
  const { userId, isLoggedIn } = useAuth();
  const [certificate, setCertificate] = useState<IssuedCertificate | null>(
    null,
  );

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured() || !isLoggedIn || !userId || !courseId) {
      setCertificate(null);
      return;
    }

    try {
      const supabase = createClient();
      const next = await getIssuedCertificateForCourse(
        supabase,
        userId,
        courseId,
      );
      setCertificate(next);
    } catch {
      setCertificate(null);
    }
  }, [courseId, isLoggedIn, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { certificate, refresh };
}
