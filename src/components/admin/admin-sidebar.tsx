"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { AdminRole } from "@/lib/admin/permissions";

const links: { href: string; label: string; roles: AdminRole[] }[] = [
  { href: "/admin", label: "Home", roles: ["super_admin", "content_editor"] },
  { href: "/admin/users", label: "Users", roles: ["super_admin"] },
  { href: "/admin/settings", label: "Settings", roles: ["super_admin"] },
];

export function AdminSidebar({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  const visible = links.filter((link) => link.roles.includes(role));
  return (
    <nav
      aria-label="Admin"
      className="flex gap-2 overflow-x-auto lg:w-48 lg:flex-col lg:overflow-visible"
    >
      {visible.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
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
