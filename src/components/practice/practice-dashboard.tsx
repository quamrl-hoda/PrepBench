"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ExerciseCard } from "@/components/practice/exercise-card";
import { LinkButton } from "@/components/shared/link-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePracticeStore } from "@/hooks/use-practice-store";
import type { PublicExercise } from "@/types/practice";

type Summary = {
  total: number;
  byDifficulty: { easy: number; medium: number; hard: number };
  subjects: Array<{ slug: string; title: string; count: number }>;
  featured: string[];
};

export function PracticeDashboard({
  summary,
  exercises,
}: {
  summary: Summary;
  exercises: PublicExercise[];
}) {
  const store = usePracticeStore();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [subject, setSubject] = useState("");
  const known = useMemo(() => new Set(exercises.map((item) => item.slug)), [exercises]);
  const solved = store.solved.filter((slug) => known.has(slug));
  const solvedSet = new Set(solved);
  const filtered = exercises.filter((item) => {
    const needle = query.trim().toLowerCase();
    const matchesText =
      !needle ||
      item.title.toLowerCase().includes(needle) ||
      item.topicTitle.toLowerCase().includes(needle) ||
      item.categoryLabel.toLowerCase().includes(needle);
    return matchesText && (!difficulty || item.difficulty === difficulty) && (!subject || item.subjectSlug === subject);
  });
  const continueSlug = known.has(store.lastExercise) ? store.lastExercise : "";
  const continueExercise = exercises.find((item) => item.slug === continueSlug);
  const featured = exercises.filter((item) => summary.featured.includes(item.slug));
  const recommended = new Map<string, PublicExercise>();
  for (const exercise of exercises) {
    if (solvedSet.has(exercise.slug)) continue;
    if (!recommended.has(exercise.topicSlug)) recommended.set(exercise.topicSlug, exercise);
  }

  return (
    <div className="space-y-10">
      <p className="text-sm text-muted-foreground">
        Practice progress stays in this browser. It is not synchronized between devices.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Exercises" value={String(summary.total)} />
        <Stat label="Solved on this browser" value={String(solved.length)} />
        <Stat label="Unsolved" value={String(summary.total - solved.length)} />
        <Stat
          label="Easy / Medium / Hard"
          value={`${summary.byDifficulty.easy} / ${summary.byDifficulty.medium} / ${summary.byDifficulty.hard}`}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <LinkButton href="/practice/mcq">MCQ bank</LinkButton>
        <LinkButton href="/practice/quizzes" variant="outline">
          Quizzes
        </LinkButton>
        <LinkButton href="/practice/challenges" variant="outline">
          Challenges
        </LinkButton>
        <Button variant="ghost" onClick={store.clearPracticeData}>
          Clear local practice data
        </Button>
      </div>
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">Continue practicing</h2>
          {continueExercise ? (
            <ExerciseCard exercise={continueExercise} solved={solvedSet.has(continueExercise.slug)} />
          ) : (
            <p className="text-sm text-muted-foreground">Open an exercise and it will stay here on this browser.</p>
          )}
        </div>
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">Recent activity</h2>
          {store.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No attempts on this browser yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {store.history.slice(0, 5).map((item) => (
                <li key={item.id} className="rounded-xl border border-border px-3 py-2">
                  {item.title} · {item.score}/{item.total}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Starter exercises</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {featured.map((exercise) => (
            <ExerciseCard key={exercise.slug} exercise={exercise} solved={solvedSet.has(exercise.slug)} />
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Recommended topics</h2>
        {recommended.size === 0 ? (
          <p className="text-sm text-muted-foreground">Every published exercise is marked solved on this browser.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {[...recommended.values()].slice(0, 6).map((exercise) => (
              <li key={exercise.topicSlug}>
                <Link
                  className="inline-flex rounded-full bg-muted px-3 py-1 text-sm hover:bg-muted/70"
                  href={`/learn/${exercise.subjectSlug}/${exercise.topicSlug}`}
                >
                  {exercise.topicTitle}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_10rem_12rem]">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises" />
          <select className="h-8 rounded-lg border border-input bg-background px-2 text-sm" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select className="h-8 rounded-lg border border-input bg-background px-2 text-sm" value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option value="">All subjects</option>
            {summary.subjects.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">No exercises match these filters.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((exercise) => (
              <ExerciseCard key={exercise.slug} exercise={exercise} solved={solvedSet.has(exercise.slug)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-2xl font-semibold">{value}</p>
    </div>
  );
}
