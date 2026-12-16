import { BookOpen, Target, Trophy } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const pillars = [
  {
    icon: BookOpen,
    title: "Learn",
    description: "Structured knowledge paths built for exam readiness.",
  },
  {
    icon: Target,
    title: "Practice",
    description: "Focused drills that reinforce what you study.",
  },
  {
    icon: Trophy,
    title: "Succeed",
    description: "Track progress and build confidence before test day.",
  },
] as const;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="border-b border-border bg-gradient-to-b from-muted/40 to-background py-16 sm:py-24">
        <Container className="flex max-w-3xl flex-col items-start gap-6">
          <p className="text-sm font-medium uppercase tracking-wider text-primary">
            Phase 1 foundation
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="text-lg text-muted-foreground sm:text-xl">
            {siteConfig.tagline}
          </p>
          <p className="text-muted-foreground">
            The app shell, design system, and database utilities are in place.
            Study flows, content, and accounts arrive in Phase 2 and beyond.
          </p>
          <Button type="button" disabled className="mt-2">
            Get started (coming in Phase 2)
          </Button>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <h2 className="font-heading text-2xl font-semibold tracking-tight">
            What PrepBench will deliver
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Placeholder preview of the product direction — not functional in Phase
            1.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-3">
            {pillars.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="rounded-xl border border-border bg-card p-6 shadow-sm"
              >
                <Icon className="size-8 text-primary" aria-hidden />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </main>
  );
}