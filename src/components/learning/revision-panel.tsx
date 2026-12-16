"use client";

import { CodeBlock } from "@/components/learning/code-block";
import type { LessonBody } from "@/types/curriculum";

export function RevisionPanel({ lesson }: { lesson: LessonBody | null }) {
  if (!lesson) {
    return <p className="max-w-2xl text-muted-foreground">Open a published lesson to revise it.</p>;
  }

  const authored = lesson.revision;
  const definition = authored?.definition ?? lesson.introduction;
  const concepts = authored?.concepts ?? lesson.keyTakeaways;
  const summary = authored?.summary ?? lesson.keyTakeaways.join(" ");
  const points = authored?.points ?? lesson.keyTakeaways;
  const syntax = authored?.syntax ?? lesson.codeExamples[0]?.code;
  const language = lesson.codeExamples[0]?.language ?? "text";

  return (
    <div className="max-w-3xl space-y-6">
      {!authored ? (
        <p className="text-sm text-muted-foreground">
          This revision is assembled from the published lesson. A separate short sheet is not written for this topic yet.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">A short revision of this topic. It is shorter than the full lesson.</p>
      )}
      <section>
        <h2 className="font-heading text-xl font-semibold">Short definition</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">{definition}</p>
      </section>
      <section>
        <h2 className="font-heading text-xl font-semibold">Important concepts</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          {concepts.map((concept) => (
            <li key={concept}>{concept}</li>
          ))}
        </ul>
      </section>
      {syntax ? (
        <section>
          <h2 className="font-heading text-xl font-semibold">Key syntax</h2>
          <div className="mt-3">
            <CodeBlock language={language} code={syntax} title="Remember this" />
          </div>
        </section>
      ) : null}
      {lesson.commonMistakes.length > 0 ? (
        <section>
          <h2 className="font-heading text-xl font-semibold">Common mistakes</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {lesson.commonMistakes.map((mistake) => (
              <li key={mistake.title}>
                <span className="font-medium text-foreground">{mistake.title}.</span> {mistake.body}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        <h2 className="font-heading text-xl font-semibold">Quick summary</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">{summary}</p>
      </section>
      <section>
        <h2 className="font-heading text-xl font-semibold">Points to remember</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
