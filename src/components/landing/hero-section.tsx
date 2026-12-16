import { BarChart3, GraduationCap, Laptop, Trophy } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/50">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_20%,oklch(0.92_0.06_262),transparent_55%),radial-gradient(ellipse_60%_50%_at_20%_80%,oklch(0.95_0.04_290),transparent_50%)]"
        aria-hidden
      />
      <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
        <div className="max-w-xl space-y-6">
          <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
            Enhance your skills for a{" "}
            <span className="text-primary">brighter future</span>
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {siteConfig.tagline} PrepBench pairs structured subjects, practice
            drills, and interview prep—so you learn with clarity and prepare with
            confidence.
          </p>
          <Button
            size="lg"
            className="h-11 rounded-xl px-6 text-base shadow-md"
            render={<Link href="/explore" />}
          >
            Explore subjects
          </Button>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-sky-50 via-white to-indigo-50 shadow-xl dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950">
            <div className="absolute inset-0 flex items-end justify-center pb-8">
              <div className="flex size-48 items-center justify-center rounded-full bg-primary/10 sm:size-56">
                <div className="flex size-36 items-center justify-center rounded-full bg-primary/15 sm:size-40">
                  <Laptop
                    className="size-16 text-primary sm:size-20"
                    strokeWidth={1.25}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -top-2 right-0 max-w-[200px] rounded-2xl border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur sm:-right-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                <Trophy className="size-5" />
              </span>
              <div className="text-sm leading-snug">
                <span className="font-semibold">150K+</span>
                <span className="block text-muted-foreground">Certified students</span>
              </div>
            </div>
          </div>

          <div className="absolute top-1/3 -left-2 max-w-[220px] -translate-y-1/2 rounded-2xl border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur sm:-left-6">
            <div className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                <BarChart3 className="size-5" />
              </span>
              <div className="text-sm leading-snug">
                <span className="font-semibold">135+ hours</span>
                <span className="block text-muted-foreground">Courses & videos</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  13K+ students learning
                </span>
              </div>
            </div>
          </div>

          <div className="absolute right-8 bottom-4 max-w-[200px] rounded-2xl border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur sm:bottom-8">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <GraduationCap className="size-5" />
              </span>
              <div className="text-sm leading-snug">
                <span className="font-semibold">200K+</span>
                <span className="block text-muted-foreground">Students learning</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}