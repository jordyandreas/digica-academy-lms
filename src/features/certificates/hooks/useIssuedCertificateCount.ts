"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getIssuedCertificateCount } from "@/features/certificates/getIssuedCertificates";

export function useIssuedCertificateCount() {
  const { userId, isLoggedIn } = useAuth();
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured() || !isLoggedIn || !userId) {
      setCount(0);
      return;
    }

    try {
      const supabase = createClient();
      const next = await getIssuedCertificateCount(supabase, userId);
      setCount(next);
    } catch {
      setCount(0);
    }
  }, [isLoggedIn, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { count, refresh };
}
