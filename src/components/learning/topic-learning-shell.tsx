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
import { useMemo, useState, useSyncExternalStore } from "react";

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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { LessonBody, SyllabusModule } from "@/types/curriculum";

const COMPLETED_KEY = "prepbench.completedTopics";

export type LearningTopicModel = {
  subjectSlug: string;
  subjectTitle: string;
  moduleCount: number;
  topicCount: number;
  overviewHref: string;
  modules: SyllabusModule[];
  topicSlug: string;
  topicTitle: string;
  moduleTitle: string;
  estimatedMinutes: number;
  description: string;
  difficulty?: string;
  lesson: LessonBody | null;
  plainContent?: string;
};

const completionListeners = new Set<() => void>();

function readCompletedRaw(): string {
  try {
    return window.localStorage.getItem(COMPLETED_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeCompleted(listener: () => void) {
  completionListeners.add(listener);
  return () => completionListeners.delete(listener);
}

function parseCompleted(raw: string): Set<string> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function writeCompleted(ids: Set<string>) {
  window.localStorage.setItem(COMPLETED_KEY, JSON.stringify([...ids]));
  completionListeners.forEach((listener) => listener());
}

export function TopicLearningShell({ model }: { model: LearningTopicModel }) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const completedRaw = useSyncExternalStore(subscribeCompleted, readCompletedRaw, () => "[]");
  const completedIds = useMemo(() => parseCompleted(completedRaw), [completedRaw]);
  const [panel, setPanel] = useState<"content" | "notes" | "revise" | "questions">("content");

  const flat = useMemo(
    () => model.modules.flatMap((module) => module.topics),
    [model.modules],
  );
  const index = flat.findIndex((topic) => topic.slug === model.topicSlug);
  const prev = index > 0 ? flat[index - 1] : undefined;
  const next = index >= 0 && index < flat.length - 1 ? flat[index + 1] : undefined;
  const completionId = `${model.subjectSlug}:${model.topicSlug}`;

  const markCompleted = () => {
    const nextIds = new Set(completedIds);
    nextIds.add(completionId);
    writeCompleted(nextIds);
  };

  const sidebar = (embedded: boolean) => (
    <SyllabusSidebar
      subjectName={model.subjectTitle}
      moduleCount={model.moduleCount}
      topicCount={model.topicCount}
      modules={model.modules}
      activeTopicSlug={model.topicSlug}
      completedIds={completedIds}
      subjectSlug={model.subjectSlug}
      collapsed={sidebarCollapsed}
      onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
      embedded={embedded}
    />
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col lg:flex-row">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/20 px-4 py-3 lg:hidden">
        <div>
          <p className="text-sm font-semibold leading-tight">{model.subjectTitle}</p>
          <p className="text-xs text-muted-foreground">
            {model.moduleCount} modules · {model.topicCount} topics
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setMobileOpen(true)}>
          <ListTree className="size-4" />
          Syllabus
        </Button>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(100vw-2rem,22rem)] p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Syllabus</SheetTitle>
          </SheetHeader>
          <div onClick={() => setMobileOpen(false)}>{sidebar(true)}</div>
        </SheetContent>
      </Sheet>

      <div className="hidden lg:block">{sidebar(false)}</div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border bg-card/50 px-4 py-4 sm:px-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/explore">Explore</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href={model.overviewHref}>{model.subjectTitle}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{model.topicTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="mt-3 font-heading text-2xl font-semibold tracking-tight">
            {model.topicTitle}
          </h1>
          <p className="text-sm text-muted-foreground">
            {model.moduleTitle}
            {model.difficulty ? ` · ${model.difficulty}` : ""} · {model.estimatedMinutes} min
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant={panel === "content" ? "default" : "outline"} onClick={() => setPanel("content")}>
              Lesson
            </Button>
            <Button type="button" size="sm" variant={panel === "notes" ? "default" : "outline"} onClick={() => setPanel("notes")}>
              <StickyNote className="size-4" /> Notes
            </Button>
            <Button type="button" size="sm" variant={panel === "revise" ? "default" : "outline"} onClick={() => setPanel("revise")}>
              <BookMarked className="size-4" /> Revise
            </Button>
            <Button type="button" size="sm" variant={panel === "questions" ? "default" : "outline"} onClick={() => setPanel("questions")}>
              <FileQuestion className="size-4" /> Questions
            </Button>
          </div>
        </header>

        <article className="flex-1 px-4 py-6 sm:px-8">
          {panel === "content" && model.lesson ? <LessonBodyView lesson={model.lesson} /> : null}
          {panel === "content" && !model.lesson ? (
            <div className="max-w-3xl space-y-4">
              <p className="text-lg text-muted-foreground">{model.description}</p>
              {model.plainContent ? (
                <p className="leading-relaxed text-foreground">
                  <FormattedText text={model.plainContent} />
                </p>
              ) : null}
            </div>
          ) : null}
          {panel === "notes" && (
            <p className="max-w-2xl text-muted-foreground">
              Notes stay in this browser for now. Open the{" "}
              <Link href="/notes" className="font-medium text-primary hover:underline">
                notes library
              </Link>{" "}
              for the saved list from earlier phases.
            </p>
          )}
          {panel === "revise" && (
            <ul className="max-w-2xl list-disc space-y-2 pl-5 text-muted-foreground">
              {(model.lesson?.keyTakeaways ?? ["Restate the idea in one sentence.", "Name one example."]).map(
                (item) => (
                  <li key={item}>{item}</li>
                ),
              )}
            </ul>
          )}
          {panel === "questions" && (
            <p className="text-muted-foreground">
              Checkpoint questions are not part of this curriculum release. Practice sets live on{" "}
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
              onClick={() => prev && router.push(`/learn/${model.subjectSlug}/${prev.slug}`)}
            >
              <ArrowLeft className="size-4" /> Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!next}
              onClick={() => next && router.push(`/learn/${model.subjectSlug}/${next.slug}`)}
            >
              Next <ArrowRight className="size-4" />
            </Button>
          </div>
          <Button type="button" onClick={markCompleted}>
            <CheckCircle2 className="size-4" />
            {completedIds.has(completionId) ? "Completed" : "Mark as completed"}
          </Button>
        </footer>
      </div>
    </div>
  );
}

function LessonBodyView({ lesson }: { lesson: LessonBody }) {
  return (
    <div className="max-w-3xl space-y-8">
      <p className="text-lg leading-relaxed">{lesson.introduction}</p>
      {lesson.theorySections.map((section) => (
        <section key={section.heading}>
          <h2 className="font-heading text-xl font-semibold">{section.heading}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            <FormattedText text={section.body} />
          </p>
        </section>
      ))}
      {lesson.codeExamples.map((example) => (
        <section key={example.title}>
          <h2 className="font-heading text-xl font-semibold">{example.title}</h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-4 text-sm">
            <code>{example.code}</code>
          </pre>
          <p className="mt-2 text-sm text-muted-foreground">{example.explanation}</p>
        </section>
      ))}
      {lesson.realWorldExamples.map((example) => (
        <section key={example.title}>
          <h2 className="font-heading text-xl font-semibold">{example.title}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{example.body}</p>
        </section>
      ))}
      <section>
        <h2 className="font-heading text-xl font-semibold">Key takeaways</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
          {lesson.keyTakeaways.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
