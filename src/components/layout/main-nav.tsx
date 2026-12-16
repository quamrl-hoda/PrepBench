"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { accountNav, adminNav, primaryNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

/** Top app links: Explore … Notes, Admin (no tagline in this row). */
export const appTopNav = [
  ...primaryNav,
  accountNav[0],
  adminNav,
] as const;

export function MainNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav className={cn("items-center gap-0.5", className)} aria-label="Primary">
      {appTopNav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`)) ||
          (item.href === "/explore" &&
            (pathname === "/" || pathname.startsWith("/learn/")));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}