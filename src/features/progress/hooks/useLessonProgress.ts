"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/hooks/useAuth";

const STORAGE_KEY = "completedLessons";
const PROGRESS_CHANGE = "digica-lesson-progress-change";

export type MarkLessonCompletedResult = {
  lessonAlreadyCompleted: boolean;
  completedCount: number;
  totalLessons: number;
  courseJustCompleted: boolean;
  courseAlreadyCompleted: boolean;
};

function readIdsFromStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIdsToStorage(ids: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...new Set(ids)].sort()),
  );
  window.dispatchEvent(new Event(PROGRESS_CHANGE));
}

function getSnapshotString(): string {
  return JSON.stringify([...new Set(readIdsFromStorage())].sort());
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const go = () => onStoreChange();
  window.addEventListener(PROGRESS_CHANGE, go);
  window.addEventListener("storage", go);
  return () => {
    window.removeEventListener(PROGRESS_CHANGE, go);
    window.removeEventListener("storage", go);
  };
}

function getServerSnapshot() {
  return "[]";
}

function mergeIds(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])].sort();
}

export function useLessonProgress() {
  const { isLoggedIn } = useAuth();
  const [remoteIds, setRemoteIds] = useState<string[] | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);

  const localSnap = useSyncExternalStore(
    subscribe,
    getSnapshotString,
    getServerSnapshot,
  );

  const localIds = useMemo(() => {
    try {
      const ids = JSON.parse(localSnap) as string[];
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  }, [localSnap]);

  useEffect(() => {
    if (!isLoggedIn) {
      setRemoteIds(null);
      setLoadingRemote(false);
      return;
    }

    let cancelled = false;
    setLoadingRemote(true);
    const supabase = createClient();

    void (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic LMS table
      const { data, error } = await (supabase as any)
        .from("lms_lesson_completions")
        .select("lesson_id");

      if (cancelled) return;

      if (error) {
        console.warn("[lms] Could not load lesson completions:", error.message);
        setRemoteIds([]);
        setLoadingRemote(false);
        return;
      }

      const ids = ((data ?? []) as Array<{ lesson_id: string }>)
        .map((row) => row.lesson_id)
        .filter(Boolean);

      const merged = mergeIds(ids, readIdsFromStorage());
      setRemoteIds(merged);
      writeIdsToStorage(merged);
      setLoadingRemote(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  const completed = useMemo(() => {
    const ids = isLoggedIn && remoteIds ? remoteIds : localIds;
    return new Set<string>(ids);
  }, [isLoggedIn, remoteIds, localIds]);

  const getCompletedLessons = useCallback((): string[] => {
    return Array.from(completed).sort();
  }, [completed]);

  const markLessonCompleted = useCallback(
    async (input: {
      lessonId: string;
      courseId: string;
    }): Promise<MarkLessonCompletedResult | null> => {
      const { lessonId, courseId } = input;

      // Optimistic local update for UI.
      const nextLocal = mergeIds(readIdsFromStorage(), [lessonId]);
      writeIdsToStorage(nextLocal);
      setRemoteIds((prev) => mergeIds(prev ?? [], [lessonId]));

      if (!isLoggedIn) {
        return null;
      }

      const supabase = createClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- RPC not in generated types
      const { data, error } = await (supabase as any).rpc(
        "lms_mark_lesson_completed",
        {
          p_lesson_id: lessonId,
          p_course_id: courseId,
        },
      );

      if (error) {
        console.warn("[lms] mark lesson completed failed:", error.message);
        throw error;
      }

      const row = (data ?? {}) as Record<string, unknown>;
      return {
        lessonAlreadyCompleted: Boolean(row.lesson_already_completed),
        completedCount: Number(row.completed_count ?? 0),
        totalLessons: Number(row.total_lessons ?? 0),
        courseJustCompleted: Boolean(row.course_just_completed),
        courseAlreadyCompleted: Boolean(row.course_already_completed),
      };
    },
    [isLoggedIn],
  );

  const isLessonCompleted = useCallback(
    (lessonId: string): boolean => completed.has(lessonId),
    [completed],
  );

  const completedLessonIds = useMemo(
    () => Array.from(completed).sort(),
    [completed],
  );

  return {
    getCompletedLessons,
    markLessonCompleted,
    isLessonCompleted,
    completedLessonIds,
    loadingRemote,
  };
}
