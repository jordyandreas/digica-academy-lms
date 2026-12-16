"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HashLink } from "@/components/layout/HashLink";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ARTICLES_ENABLED, COURSES_ENABLED } from "@/constants/features";
import { cn } from "@/lib/utils";

const triggerClassName = cn(
  "header-nav-link gap-1",
  "data-[state=open]:border-[rgba(98,10,121,0.18)]",
  "data-[state=open]:bg-[linear-gradient(135deg,rgba(227,213,255,0.55)_0%,rgba(255,255,255,0.42)_55%,rgba(228,239,255,0.5)_100%)]",
  "data-[state=open]:shadow-[0_8px_22px_rgba(98,10,121,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
);

type NavItem = {
  href: string;
  label: string;
  description?: string;
};

const PROGRAM_ITEMS: NavItem[] = [
  {
    href: "#programs",
    label: "Live programs",
    description: "Workshops & bootcamps with mentors",
  },
  ...(COURSES_ENABLED
    ? [
        {
          href: "#courses",
          label: "Self-paced Courses",
          description: "Recorded videos — learn anytime",
        } satisfies NavItem,
      ]
    : []),
];

const MORE_ITEMS: NavItem[] = [
  { href: "#testimonials", label: "Alumni" },
  ...(ARTICLES_ENABLED
    ? [{ href: "#articles", label: "Articles" } satisfies NavItem]
    : []),
];

function NavDropdown({
  label,
  items,
  contentClassName,
}: {
  label: string;
  items: NavItem[];
  contentClassName?: string;
}) {
  if (items.length === 0) return null;

  if (items.length === 1) {
    const only = items[0];
    return (
      <HashLink href={only.href} className="header-nav-link">
        {label === "More" ? only.label : label}
      </HashLink>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={triggerClassName}>
        {label}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={cn("p-1.5", contentClassName)}>
        {items.map((item) => (
          <DropdownMenuItem
            key={item.href}
            asChild
            className="cursor-pointer rounded-lg p-0 focus:bg-transparent data-[highlighted]:bg-transparent"
          >
            <HashLink
              href={item.href}
              className={cn(
                "flex w-full flex-col items-start gap-0.5 rounded-lg px-3 py-2.5 text-left outline-none",
                "hover:bg-zinc-100 focus:bg-zinc-100 data-[highlighted]:bg-zinc-100"
              )}
            >
              <span className="text-sm font-medium text-zinc-900">
                {item.label}
              </span>
              {item.description ? (
                <span className="text-xs leading-snug text-zinc-500">
                  {item.description}
                </span>
              ) : null}
            </HashLink>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DesktopGuestNav({ className }: { className?: string }) {
  return (
    <nav
      className={cn(
        "hidden flex-1 items-center justify-center gap-1 text-sm lg:flex xl:gap-2",
        className
      )}
      aria-label="Main"
    >
      <NavDropdown
        label="Programs"
        items={PROGRAM_ITEMS}
        contentClassName={PROGRAM_ITEMS.some((i) => i.description) ? "min-w-[16.5rem]" : undefined}
      />
      <HashLink href="#how-it-works" className="header-nav-link">
        How it works
      </HashLink>
      <HashLink href="#curriculum" className="header-nav-link">
        Curriculum
      </HashLink>
      <HashLink href="#instructor" className="header-nav-link">
        Instructors
      </HashLink>
      <NavDropdown label="More" items={MORE_ITEMS} contentClassName="min-w-[10rem]" />
    </nav>
  );
}

type MobileAccordionId = "programs" | "more";

function MobileAccordion({
  id,
  label,
  items,
  openId,
  onOpenChange,
  onNavigate,
  linkClass,
}: {
  id: MobileAccordionId;
  label: string;
  items: NavItem[];
  openId: MobileAccordionId | null;
  onOpenChange: (id: MobileAccordionId | null) => void;
  onNavigate: () => void;
  linkClass: string;
}) {
  const open = openId === id;
  const panelId = `mobile-nav-${id}-panel`;

  return (
    <div className="space-y-1">
      <button
        type="button"
        className={cn(linkClass, "justify-between gap-2")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(open ? null : id)}
      >
        <span>{label}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 opacity-70 transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden
        />
      </button>
      {open ? (
        <div id={panelId} className="space-y-1 pb-1" role="group" aria-label={label}>
          {items.map((item) => (
            <HashLink
              key={item.href}
              href={item.href}
              className={cn(linkClass, "pl-5")}
              onClick={onNavigate}
            >
              {item.description ? (
                <span className="flex flex-col items-start gap-0.5 text-left">
                  <span>{item.label}</span>
                  <span className="text-xs font-normal text-zinc-500">
                    {item.description}
                  </span>
                </span>
              ) : (
                item.label
              )}
            </HashLink>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function MobileGuestNavLinks({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const [openId, setOpenId] = useState<MobileAccordionId | null>(null);
  const linkClass =
    "header-nav-link min-h-12 w-full justify-start rounded-xl px-3 text-base";

  return (
    <nav className="flex flex-col gap-1 py-2" aria-label="Main">
      {PROGRAM_ITEMS.length > 1 ? (
        <MobileAccordion
          id="programs"
          label="Programs"
          items={PROGRAM_ITEMS}
          openId={openId}
          onOpenChange={setOpenId}
          onNavigate={onNavigate}
          linkClass={linkClass}
        />
      ) : (
        <HashLink href="#programs" className={linkClass} onClick={onNavigate}>
          Programs
        </HashLink>
      )}

      <HashLink href="#how-it-works" className={linkClass} onClick={onNavigate}>
        How it works
      </HashLink>
      <HashLink href="#curriculum" className={linkClass} onClick={onNavigate}>
        Curriculum
      </HashLink>
      <HashLink href="#instructor" className={linkClass} onClick={onNavigate}>
        Instructors
      </HashLink>

      {MORE_ITEMS.length > 1 ? (
        <MobileAccordion
          id="more"
          label="More"
          items={MORE_ITEMS}
          openId={openId}
          onOpenChange={setOpenId}
          onNavigate={onNavigate}
          linkClass={linkClass}
        />
      ) : MORE_ITEMS[0] ? (
        <HashLink
          href={MORE_ITEMS[0].href}
          className={linkClass}
          onClick={onNavigate}
        >
          {MORE_ITEMS[0].label}
        </HashLink>
      ) : null}
    </nav>
  );
}
