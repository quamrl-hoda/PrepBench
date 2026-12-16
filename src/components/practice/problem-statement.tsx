import Link from "next/link";

import { difficultyClass, formatDifficulty } from "@/components/practice/labels";
import type { PublicExercise } from "@/types/practice";

export function ProblemStatement({ exercise }: { exercise: PublicExercise }) {
  return (
    <article className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-medium ${difficultyClass[exercise.difficulty]}`}>
            {formatDifficulty(exercise.difficulty)}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5">{exercise.categoryLabel}</span>
          {exercise.scored ? null : (
            <span className="rounded-full bg-muted px-2 py-0.5">Editor only</span>
          )}
        </div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{exercise.title}</h1>
        <p className="text-sm text-muted-foreground">
          {exercise.subjectTitle}
          {" · "}
          <Link className="text-primary underline-offset-4 hover:underline" href={`/learn/${exercise.subjectSlug}/${exercise.topicSlug}`}>
            {exercise.topicTitle}
          </Link>
        </p>
      </div>
      <p className="whitespace-pre-wrap leading-7">{exercise.description}</p>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Input format</h2>
        <p className="text-sm text-muted-foreground">{exercise.inputFormat}</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Output format</h2>
        <p className="text-sm text-muted-foreground">{exercise.outputFormat}</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Constraints</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {exercise.constraints.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {exercise.examples.map((example, index) => (
        <section key={`${example.input}-${index}`} className="space-y-2 rounded-xl bg-muted/40 p-4">
          <h2 className="text-sm font-semibold">Example {index + 1}</h2>
          <pre className="overflow-x-auto text-sm">Input{"\n"}{example.input}</pre>
          <pre className="overflow-x-auto text-sm">Output{"\n"}{example.output}</pre>
          <p className="text-sm text-muted-foreground">{example.explanation}</p>
        </section>
      ))}
      {exercise.expectedComplexity ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Expected complexity</h2>
          <p className="text-sm text-muted-foreground">{exercise.expectedComplexity}</p>
        </section>
      ) : null}
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Hints</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {exercise.hints.map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
