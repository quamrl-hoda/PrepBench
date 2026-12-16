"use client";

import { Bookmark } from "lucide-react";

import { CodeBlock } from "@/components/learning/code-block";
import { MarkdownView } from "@/components/learning/markdown-view";
import { Badge } from "@/components/ui/badge";
import { bookmarkId, conceptKey, type Bookmark as BookmarkRecord } from "@/lib/learning-storage";
import type { LessonBody } from "@/types/curriculum";

export function LessonDocument({
  lesson,
  objectives,
  subjectSlug,
  topicSlug,
  bookmarks,
  onToggleBookmark,
}: {
  lesson: LessonBody;
  objectives: string[];
  subjectSlug: string;
  topicSlug: string;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (bookmark: BookmarkRecord) => void;
}) {
  return (
    <div className="max-w-3xl space-y-8">
      {lesson.depth === "concise" ? (
        <p className="text-sm text-muted-foreground">
          A concise lesson is published for this topic. A longer walkthrough, revision sheet, and question set are not written yet.
        </p>
      ) : null}

      {objectives.length > 0 ? (
        <section>
          <h2 className="font-heading text-xl font-semibold">Learning objectives</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
            {objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="text-lg">
        <h2 className="font-heading text-xl font-semibold">Introduction</h2>
        <div className="mt-3 text-base">
          <MarkdownView text={lesson.introduction} />
        </div>
      </section>

      {lesson.theorySections.map((section) => (
        <section key={section.heading}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-xl font-semibold">{section.heading}</h2>
            {section.level ? (
              <Badge variant="outline" className="capitalize">
                {section.level}
              </Badge>
            ) : null}
          </div>
          <div className="mt-3 text-muted-foreground">
            <MarkdownView text={section.body} />
          </div>
        </section>
      ))}

      {lesson.codeExamples.map((example) => (
        <section key={example.title} className="space-y-3">
          <h2 className="font-heading text-xl font-semibold">{example.title}</h2>
          <CodeBlock
            title={example.title}
            language={example.language}
            code={example.code}
            expectedOutput={example.expectedOutput}
            steps={example.steps}
            explanation={example.explanation}
          />
        </section>
      ))}

      {lesson.realWorldExamples.map((example) => (
        <section key={example.title}>
          <h2 className="font-heading text-xl font-semibold">{example.title}</h2>
          <div className="mt-3 text-muted-foreground">
            <MarkdownView text={example.body} />
          </div>
        </section>
      ))}

      {lesson.commonMistakes.length > 0 ? (
        <section>
          <h2 className="font-heading text-xl font-semibold">Common mistakes</h2>
          <ul className="mt-3 space-y-3">
            {lesson.commonMistakes.map((mistake) => (
              <li key={mistake.title} className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
                <p className="font-medium">{mistake.title}</p>
                <div className="mt-1 text-sm text-muted-foreground">
                  <MarkdownView text={mistake.body} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {lesson.bestPractices.length > 0 ? (
        <section>
          <h2 className="font-heading text-xl font-semibold">Best practices</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
            {lesson.bestPractices.map((practice) => (
              <li key={practice}>{practice}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="font-heading text-xl font-semibold">Key takeaways</h2>
        <ul className="mt-3 space-y-2">
          {lesson.keyTakeaways.map((item) => {
            const id = bookmarkId("concept", subjectSlug, `${topicSlug}:${conceptKey(item)}`);
            const saved = bookmarks.some((bookmark) => bookmark.id === id);
            return (
              <li key={item} className="flex items-start gap-2 rounded-lg border border-border px-3 py-2">
                <span className="min-w-0 flex-1 text-sm leading-relaxed">{item}</span>
                <button
                  type="button"
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-pressed={saved}
                  aria-label={saved ? `Remove bookmark for ${item}` : `Bookmark ${item}`}
                  onClick={() =>
                    onToggleBookmark({
                      id,
                      type: "concept",
                      title: item,
                      href: `/learn/${subjectSlug}/${topicSlug}`,
                      subjectSlug,
                      topicSlug,
                      savedAt: new Date().toISOString(),
                    })
                  }
                >
                  <Bookmark className={saved ? "size-4 fill-current text-primary" : "size-4"} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
