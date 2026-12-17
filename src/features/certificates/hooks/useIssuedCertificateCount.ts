"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getIssuedCertificateIds } from "@/features/certificates/getIssuedCertificates";
import {
  readSeenCertificateIds,
  subscribeSeenCertificates,
} from "@/features/certificates/seenCertificatesStorage";

function getSeenSnapshot(): string {
  return JSON.stringify(readSeenCertificateIds());
}

function getServerSeenSnapshot(): string {
  return "[]";
}

export function useIssuedCertificateCount() {
  const { userId, isLoggedIn } = useAuth();
  const [issuedIds, setIssuedIds] = useState<string[]>([]);
  const seenSnapshot = useSyncExternalStore(
    subscribeSeenCertificates,
    getSeenSnapshot,
    getServerSeenSnapshot,
  );

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured() || !isLoggedIn || !userId) {
      setIssuedIds([]);
      return;
    }

    try {
      const supabase = createClient();
      const next = await getIssuedCertificateIds(supabase, userId);
      setIssuedIds(next);
    } catch {
      setIssuedIds([]);
    }
  }, [isLoggedIn, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const seenIds = new Set(JSON.parse(seenSnapshot) as string[]);
  const count = issuedIds.filter((id) => !seenIds.has(id)).length;

  return { count, refresh };
}
