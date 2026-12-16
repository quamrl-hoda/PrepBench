"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const exploreLinks = [
  { href: "/explore", label: "All subjects" },
  { href: "/categories", label: "Categories" },
  { href: "/practice", label: "Practice" },
];

const programLinks = [
  { href: "/roadmaps", label: "Career roadmaps" },
  { href: "/interview", label: "Interview prep" },
  { href: "/dashboard", label: "Student dashboard" },
];

export function MarketingMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" aria-label="Open menu" />
        }
      >
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(100vw-2rem,20rem)] px-6">
        <SheetHeader>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <BrandLogo className="text-lg" />
        </SheetHeader>
        <div className="mt-8 space-y-6 overflow-y-auto pb-8">
          <Section title="Explore">
            {exploreLinks.map((l) => (
              <NavLink key={l.href} href={l.href} onNavigate={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </Section>
          <Section title="Programs">
            {programLinks.map((l) => (
              <NavLink key={l.href} href={l.href} onNavigate={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </Section>
          <Link
            href="/categories"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
          >
            Find your interest
          </Link>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1">
              Login
            </Button>
            <Button type="button" className="flex-1">
              Join for free
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function NavLink({
  href,
  children,
  onNavigate,
}: {
  href: string;
  children: React.ReactNode;
  onNavigate: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
      >
        {children}
      </Link>
    </li>
  );
}