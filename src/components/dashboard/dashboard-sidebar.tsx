"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/learning", label: "Learning" },
  { href: "/dashboard/practice", label: "Practice" },
  { href: "/dashboard/assessments", label: "Assessments" },
  { href: "/dashboard/interviews", label: "Interviews" },
  { href: "/dashboard/activity", label: "Activity" },
  { href: "/dashboard/bookmarks", label: "Bookmarks" },
  { href: "/dashboard/recommendations", label: "Recommendations" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Dashboard"
      className="flex gap-2 overflow-x-auto lg:w-48 lg:flex-col lg:overflow-visible"
    >
      {links.map((link) => {
        const active =
          link.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              active
                ? "shrink-0 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                : "shrink-0 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
            }
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
