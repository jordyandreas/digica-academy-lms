"use client";

import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CourseCompletionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
};

export function CourseCompletionModal({
  open,
  onOpenChange,
  courseTitle,
}: CourseCompletionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 border-zinc-200 p-0" showCloseButton>
        <DialogHeader className="space-y-3 px-6 pb-2 pt-6 text-left">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <PartyPopper className="h-6 w-6" aria-hidden />
          </div>
          <DialogTitle className="font-display text-2xl font-bold tracking-tight text-zinc-900">
            Congratulations!
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-zinc-600">
            You completed every lesson in{" "}
            <span className="font-medium text-zinc-800">{courseTitle}</span>.
            Great work finishing the full curriculum.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 px-6 py-4 text-sm leading-relaxed text-zinc-600">
          <p>
            Your e-certificate will be prepared and sent within{" "}
            <span className="font-medium text-zinc-800">
              5–7 business days
            </span>
            . Digica will follow up once it is ready.
          </p>
          <p className="text-xs text-zinc-500">
            Make sure your profile name and email are up to date so we can
            issue the certificate correctly.
          </p>
        </div>
        <DialogFooter className="border-t border-zinc-100 px-6 py-4 sm:justify-end">
          <Button type="button" onClick={() => onOpenChange(false)}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
