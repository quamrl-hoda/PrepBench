"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { appTopNav } from "@/components/layout/main-nav";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" aria-label="Open navigation menu" />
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
          <Logo />
        </SheetHeader>
        <ul className="mt-8 space-y-1">
          <li>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={cn(
                "flex rounded-lg px-3 py-2.5 text-sm font-medium",
                pathname === "/" ? "bg-primary/10 text-primary" : "hover:bg-muted",
              )}
            >
              Home (current lesson)
            </Link>
          </li>
          {appTopNav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex rounded-lg px-3 py-2.5 text-sm font-medium",
                    active ? "bg-primary/10 text-primary" : "hover:bg-muted",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}