import { ArrowRight, Coins, Megaphone, MonitorSmartphone, PieChart } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { landingCategoryCards } from "@/data/mock/landing";
import { cn } from "@/lib/utils";
import type { LandingCategoryCard } from "@/types/landing";

const iconMap = {
  design: MonitorSmartphone,
  finance: Coins,
  marketing: Megaphone,
  data: PieChart,
} as const;

const toneMap: Record<LandingCategoryCard["tone"], string> = {
  sky: "bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300",
  violet: "bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300",
  rose: "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

export function CategoryExplore() {
  return (
    <section className="border-t border-border/50 bg-muted/20 py-16 sm:py-20">
      <Container>
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Learn something new
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Explore subjects by category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>

        <ul className="grid gap-4 lg:grid-cols-3">
          {landingCategoryCards.map((cat) => {
            const Icon = iconMap[cat.icon];
            return (
              <li key={cat.id}>
                <Link
                  href={`/categories?highlight=${cat.slug}`}
                  className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span
                    className={cn(
                      "flex size-14 shrink-0 items-center justify-center rounded-2xl",
                      toneMap[cat.tone],
                    )}
                  >
                    <Icon className="size-7" strokeWidth={1.5} />
                  </span>
                  <div>
                    <h3 className="font-semibold">{cat.title}</h3>
                    <p className="text-sm text-muted-foreground">{cat.courseCount}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}