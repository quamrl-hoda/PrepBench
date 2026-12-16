"use client";

import Link from "next/link";

import { useDashboard } from "@/components/dashboard/dashboard-context";

export function RecommendationCard() {
  const { recommendations } = useDashboard();
  return (
    <ul className="space-y-3">
      {recommendations.map((item) => (
        <li key={item.href} className="rounded-xl border border-border p-4 text-sm">
          <p className="font-medium">{item.title}</p>
          <p className="mt-1 text-muted-foreground">{item.reason}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {[item.subject, item.difficulty].filter(Boolean).join(" · ")}
          </p>
          <Link
            className="mt-2 inline-block font-medium text-primary underline-offset-4 hover:underline"
            href={item.href}
          >
            {item.action}
          </Link>
        </li>
      ))}
    </ul>
  );
}
