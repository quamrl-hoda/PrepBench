"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { accountNav, adminNav, primaryNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function MainNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const items = [...primaryNav, ...accountNav.slice(0, 1), adminNav];

  return (
    <nav className={cn("hidden items-center gap-1 lg:flex", className)}>
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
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