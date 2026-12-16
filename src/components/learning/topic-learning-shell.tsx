"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  FileQuestion,
  ListTree,
  StickyNote,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { SyllabusSidebar } from "@/components/learning/syllabus-sidebar";
import { FormattedText } from "@/components/shared/formatted-text";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { getAdjacentTopics } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { Subject, Topic } from "@/types/content";

type TopicLearningShellProps = {
  subject: Subject;
  topic: Topic;
  moduleTitle: string;
};

export function TopicLearningShell({
  subject,
  topic,
  moduleTitle,
}: TopicLearningShellProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    () => new Set(["topic-js-types"]),
  );
  const [panel, setPanel] = useState<"content" | "notes" | "revise" | "questions">(
    "content",
  );

  const { prev, next } = useMemo(
    () => getAdjacentTopics(subject, topic.id),
    [subject, topic.id],
  );

  const markCompleted = () => {
    setCompletedIds((prevSet) => new Set(prevSet).add(topic.id));
  };

  const syllabus = (
    <SyllabusSidebar
      subjectName={subject.name}
      moduleCount={subject.moduleCount}
      modules={subject.modules}
      activeTopicId={topic.id}
      completedIds={completedIds}
      subjectSlug={subject.slug}
      collapsed={sidebarCollapsed}
      onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
    />
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col lg:flex-row">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/20 px-4 py-3 lg:hidden">
        <div>
          <p className="text-sm font-semibold leading-tight">{subject.name}</p>
          <p className="text-xs text-muted-foreground">
            {subject.moduleCount} modules
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setMobileSyllabusOpen((open) => !open)}
        >
          <ListTree className="size-4" />
          {mobileSyllabusOpen ? "Hide syllabus" : "Syllabus"}
        </Button>
      </div>

      <div
        className={cn(
          "lg:flex lg:shrink-0",
          mobileSyllabusOpen ? "block" : "hidden lg:block",
        )}
      >
        {syllabus}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border bg-card/50 px-4 py-4 sm:px-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/explore">Explore</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href={`/subjects/${subject.slug}`}>
                  {subject.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{topic.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="mt-3 font-heading text-2xl font-semibold tracking-tight">
            {topic.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {moduleTitle} · {topic.durationMinutes} min read
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={panel === "content" ? "default" : "outline"}
              onClick={() => setPanel("content")}
            >
              Lesson
            </Button>
            <Button
              type="button"
              size="sm"
              variant={panel === "notes" ? "default" : "outline"}
              onClick={() => setPanel("notes")}
            >
              <StickyNote className="size-4" /> Notes
            </Button>
            <Button
              type="button"
              size="sm"
              variant={panel === "revise" ? "default" : "outline"}
              onClick={() => setPanel("revise")}
            >
              <BookMarked className="size-4" /> Revise
            </Button>
            <Button
              type="button"
              size="sm"
              variant={panel === "questions" ? "default" : "outline"}
              onClick={() => setPanel("questions")}
            >
              <FileQuestion className="size-4" /> Questions
            </Button>
          </div>
        </header>

        <article className="flex-1 px-4 py-6 sm:px-8">
          {panel === "content" && (
            <div className="max-w-3xl space-y-4">
              <p className="text-lg text-muted-foreground">{topic.summary}</p>
              <p className="leading-relaxed text-foreground">
                <FormattedText text={topic.content} />
              </p>
            </div>
          )}
          {panel === "notes" && (
            <p className="max-w-2xl text-muted-foreground">
              Local notes placeholder — jot down ideas for this topic. Persisted
              notes arrive in Phase 3. See also{" "}
              <Link href="/notes" className="font-medium text-primary hover:underline">
                your notes library
              </Link>
              .
            </p>
          )}
          {panel === "revise" && (
            <ul className="max-w-2xl list-disc space-y-2 pl-5 text-muted-foreground">
              <li>Review the summary aloud in one minute.</li>
              <li>Sketch a memory map of key terms from this topic.</li>
              <li>Revisit practice questions linked to this module.</li>
            </ul>
          )}
          {panel === "questions" && (
            <p className="text-muted-foreground">
              Three checkpoint questions will appear here after backend integration.
              For now, switch to{" "}
              <Link href="/practice" className="font-medium text-primary hover:underline">
                Practice
              </Link>
              .
            </p>
          )}
        </article>

        <footer className="flex flex-col gap-3 border-t border-border bg-muted/20 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!prev}
              onClick={() =>
                prev && router.push(`/learn/${subject.slug}/${prev.id}`)
              }
            >
              <ArrowLeft className="size-4" /> Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!next}
              onClick={() =>
                next && router.push(`/learn/${subject.slug}/${next.id}`)
              }
            >
              Next <ArrowRight className="size-4" />
            </Button>
          </div>
          <Button type="button" onClick={markCompleted}>
            <CheckCircle2 className="size-4" />
            Mark as completed
          </Button>
        </footer>
      </div>
    </div>
  );
}