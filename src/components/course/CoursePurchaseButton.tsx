"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildCoursePurchaseWhatsAppUrl } from "@/utils/admin-whatsapp";
import { cn } from "@/lib/utils";

type CoursePurchaseButtonProps = {
  courseTitle: string;
  courseSlug: string;
  priceLabel?: string | null;
  customOfferMessage?: string | null;
  className?: string;
  size?: "default" | "sm" | "lg";
  /** `onPrimary` for course hero; `default` for light surfaces. */
  tone?: "onPrimary" | "default";
};

export function CoursePurchaseButton({
  courseTitle,
  courseSlug,
  priceLabel,
  customOfferMessage,
  className,
  size = "default",
  tone = "onPrimary",
}: CoursePurchaseButtonProps) {
  const reduceMotion = useReducedMotion();
  const { isLoggedIn, displayName, email } = useAuth();
  const [hint, setHint] = useState<string | null>(null);

  const handleClick = useCallback(() => {
    if (!isLoggedIn) {
      setHint("Sign in first so we can match your account when activating access.");
      window.setTimeout(() => setHint(null), 4200);
      toast.message("Sign in to continue", {
        description: "Use the same email you will send on WhatsApp.",
      });
      return;
    }

    const url = buildCoursePurchaseWhatsAppUrl({
      courseTitle,
      courseSlug,
      participantName: displayName,
      email,
      priceLabel,
      customOfferMessage,
    });

    if (!url) {
      toast.error("WhatsApp admin number is not configured.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
    setHint(
      "After payment, Digica activates your course access on this account. You can keep browsing the outline meanwhile.",
    );
    window.setTimeout(() => setHint(null), 6000);
  }, [
    isLoggedIn,
    courseTitle,
    courseSlug,
    displayName,
    email,
    priceLabel,
    customOfferMessage,
  ]);

  return (
    <div className="flex flex-col gap-2">
      <motion.div whileTap={reduceMotion ? undefined : { scale: 0.97 }}>
        <Button
          type="button"
          size={size}
          variant={tone === "default" ? "default" : undefined}
          className={cn(
            "cursor-pointer gap-2",
            tone === "onPrimary" &&
              "bg-primary-foreground px-5 text-primary hover:bg-primary-foreground/90",
            className,
          )}
          onClick={handleClick}
        >
          <MessageCircle className="h-4 w-4" />
          Buy via WhatsApp
        </Button>
      </motion.div>
      <AnimatePresence>
        {hint ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className={cn(
              "inline-flex items-start gap-2 rounded-2xl px-4 py-2 text-xs font-medium backdrop-blur",
              tone === "onPrimary"
                ? "border border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground"
                : "border border-zinc-200 bg-zinc-50 text-zinc-700",
            )}
          >
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>{hint}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
