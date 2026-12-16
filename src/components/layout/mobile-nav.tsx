"use client";

import { LayoutDashboard, Menu, MessageSquare, Route } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  accountNav,
  adminNav,
  primaryNav,
  type NavItem,
} from "@/config/navigation";
import { cn } from "@/lib/utils";

const programLinks: NavItem[] = [
  { href: "/roadmaps", label: "Career roadmaps", icon: Route },
  { href: "/interview", label: "Interview prep", icon: MessageSquare },
  { href: "/dashboard", label: "Student dashboard", icon: LayoutDashboard },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const sections: { title: string; items: NavItem[] }[] = [
    { title: "Learn", items: primaryNav },
    { title: "Programs", items: programLinks },
    { title: "Your space", items: accountNav },
    { title: "Admin", items: [adminNav] },
  ];

  return (
    <div className="flex items-center gap-1 lg:hidden">
      <ThemeToggle />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Open navigation menu"
            />
          }
        >
          <Menu className="size-4" />
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[min(100vw-2rem,20rem)] px-6 sm:max-w-sm"
        >
          <SheetHeader>
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <BrandLogo className="text-lg sm:text-xl" />
          </SheetHeader>
          <div className="mt-8 flex flex-col gap-6 overflow-y-auto pb-6">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {section.title}
                </p>
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                            active
                              ? "bg-primary/10 text-primary"
                              : "hover:bg-muted",
                          )}
                        >
                          <Icon className="size-4 shrink-0" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="space-y-2 border-t border-border pt-4">
              <Link
                href="/categories"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
              >
                Find your interest
              </Link>
              <div className="flex gap-2 px-1">
                <Button type="button" variant="outline" className="flex-1">
                  Log in
                </Button>
                <Button type="button" className="flex-1">
                  Join for free
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}