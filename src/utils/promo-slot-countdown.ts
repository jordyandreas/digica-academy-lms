import type { ProgramType } from "@/features/programs/types";

const MINI_BOOTCAMP_INITIAL_SLOTS = 20;
const BOOTCAMP_INITIAL_SLOTS = 30;

export const PROMO_SLOT_TICK_MS = 20_000;

export type PromoSlotProgramType = Extract<
  ProgramType,
  "mini_bootcamp" | "bootcamp"
>;

export function getPromoInitialSlots(
  targetType: PromoSlotProgramType | null | undefined,
): number {
  return targetType === "bootcamp"
    ? BOOTCAMP_INITIAL_SLOTS
    : MINI_BOOTCAMP_INITIAL_SLOTS;
}

export function getPromoMinSlots(initialSlots: number): number {
  return Math.max(3, Math.round(initialSlots * 0.2));
}

// Initial slots represent the last 15% of total capacity.
const PROMO_INITIAL_REMAINING_RATIO = 0.15;

export function getPromoFilledPercent(
  slots: number,
  initialSlots: number,
): number {
  const capacity = Math.round(initialSlots / PROMO_INITIAL_REMAINING_RATIO);
  const filled = ((capacity - slots) / capacity) * 100;
  return Math.min(99, Math.max(0, Math.round(filled)));
}

type PromoSlotLevel = "critical" | "warning" | "normal";

function getPromoSlotLevel(
  slots: number,
  initialSlots: number,
): PromoSlotLevel {
  const criticalAt = Math.round((initialSlots * 6) / 15);
  const warningAt = Math.round((initialSlots * 10) / 15);

  if (slots <= criticalAt) return "critical";
  if (slots <= warningAt) return "warning";
  return "normal";
}

export function getPromoSlotNumberClass(
  slots: number,
  initialSlots: number,
): string {
  const level = getPromoSlotLevel(slots, initialSlots);
  if (level === "critical") return "text-destructive";
  if (level === "warning") return "text-amber-600";
  return "text-brand-royal";
}

export function getPromoSlotBarClass(
  slots: number,
  initialSlots: number,
): string {
  const level = getPromoSlotLevel(slots, initialSlots);
  if (level === "critical") return "bg-destructive";
  if (level === "warning") return "bg-amber-500";
  return "bg-linear-to-r from-brand-royal to-brand-lavender";
}
