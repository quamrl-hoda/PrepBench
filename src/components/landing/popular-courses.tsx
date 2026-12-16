import { Binary, Braces, Clock, Layers, Star, Users } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Card, CardContent } from "@/components/ui/card";
import { landingCourses } from "@/data/mock/landing";
import { cn } from "@/lib/utils";
import type { LandingCourse } from "@/types/landing";

const courseIcons = {
  "lc-1": Braces,
  "lc-2": Layers,
  "lc-3": Binary,
} as const;

const chipTone: Record<LandingCourse["categoryTone"], string> = {
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

export function PopularCourses() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Popular subjects
          </h2>
          <p className="mt-3 text-muted-foreground">
            Hand-picked paths learners are enrolling in this month—each with
            structured modules and practice-ready topics.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {landingCourses.map((course) => {
            const Icon = courseIcons[course.id as keyof typeof courseIcons] ?? Braces;
            return (
            <Link key={course.id} href={`/subjects/${course.slug}`}>
              <Card className="h-full overflow-hidden border-border/80 shadow-sm transition-shadow hover:shadow-lg">
                <div
                  className={cn(
                    "flex h-44 items-center justify-center bg-gradient-to-br",
                    course.imageTone,
                  )}
                >
                  <div className="flex size-24 items-center justify-center rounded-2xl bg-white/80 text-primary shadow-inner dark:bg-white/10">
                    <Icon className="size-12" strokeWidth={1.25} />
                  </div>
                </div>
                <CardContent className="space-y-3 pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-xs font-medium",
                        chipTone[course.categoryTone],
                      )}
                    >
                      {course.category}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Level: {course.level}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold leading-snug">{course.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 border-t border-border/80 pt-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4 text-primary" />
                      {course.enrollment}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="size-4 fill-amber-400 text-amber-400" />
                      {course.rating.toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-primary" />
                      {course.duration}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
          })}
        </div>
      </Container>
    </section>
  );
}