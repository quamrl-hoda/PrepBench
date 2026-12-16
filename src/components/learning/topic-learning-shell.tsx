"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookMarked,
  CheckCircle2,
  FileQuestion,
  ListTree,
  StickyNote,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { LessonDocument } from "@/components/learning/lesson-document";
import { NotesPanel } from "@/components/learning/notes-panel";
import { QuestionsPanel } from "@/components/learning/questions-panel";
import { RevisionPanel } from "@/components/learning/revision-panel";
import { SyllabusSidebar } from "@/components/learning/syllabus-sidebar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  useBookmarks,
  useCompletedTopics,
  useReadingPrefs,
  useRecentTopics,
} from "@/hooks/use-learning-store";
import { recordActivity } from "@/lib/dashboard/activity-log";
import { bookmarkId } from "@/lib/learning-storage";
import {
  completionId,
  completionStats,
  flattenTopics,
  topicNeighbors,
} from "@/lib/learning-progress";
import { cn } from "@/lib/utils";
import type { LessonBody, SyllabusModule } from "@/types/curriculum";

export type LearningTopicModel = {
  subjectSlug: string;
  subjectTitle: string;
  subjectDescription: string;
  moduleCount: number;
  topicCount: number;
  overviewHref: string;
  modules: SyllabusModule[];
  topicSlug: string;
  topicTitle: string;
  moduleTitle: string;
  moduleSlug: string;
  estimatedMinutes: number;
  description: string;
  difficulty?: string;
  objectives: string[];
  lesson: LessonBody | null;
};

const fontClass = {
  sm: "text-[0.95rem]",
  md: "text-base",
  lg: "text-lg",
};

export function TopicLearningShell({ model }: { model: LearningTopicModel }) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panel, setPanel] = useState<"content" | "notes" | "revise" | "questions">(
    "content",
  );
  const { ids, mark, unmark } = useCompletedTopics();
  const { bookmarks, toggle: toggleBookmark } = useBookmarks();
  const { prefs, setFontScale } = useReadingPrefs();
  const { visit } = useRecentTopics();
  const completedIds = useMemo(() => new Set(ids), [ids]);

  const flat = useMemo(() => flattenTopics(model.modules), [model.modules]);
  const neighbors = topicNeighbors(flat, model.topicSlug);
  const progress = completionStats(
    model.subjectSlug,
    flat.map((topic) => topic.slug),
    completedIds,
  );
  const currentId = completionId(model.subjectSlug, model.topicSlug);
  const completed = completedIds.has(currentId);
  const topicBookmarkId = bookmarkId("topic", model.subjectSlug, model.topicSlug);
  const topicSaved = bookmarks.some((bookmark) => bookmark.id === topicBookmarkId);

  useEffect(() => {
    visit({
      subjectSlug: model.subjectSlug,
      topicSlug: model.topicSlug,
      title: model.topicTitle,
      href: `/learn/${model.subjectSlug}/${model.topicSlug}`,
      visitedAt: new Date().toISOString(),
    });
  }, [model.subjectSlug, model.topicSlug, model.topicTitle, visit]);

  const go = (slug: string) => {
    setMobileOpen(false);
    router.push(`/learn/${model.subjectSlug}/${slug}`);
  };

  const sidebar = (embedded: boolean) => (
    <SyllabusSidebar
      subjectName={model.subjectTitle}
      subjectDescription={model.subjectDescription}
      moduleCount={model.moduleCount}
      topicCount={model.topicCount}
      progressPercent={progress.percent}
      completedCount={progress.done}
      modules={model.modules}
      activeTopicSlug={model.topicSlug}
      completedIds={completedIds}
      subjectSlug={model.subjectSlug}
      overviewHref={model.overviewHref}
      bookmarks={bookmarks}
      onToggleBookmark={toggleBookmark}
      collapsed={sidebarCollapsed}
      onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
      embedded={embedded}
    />
  );

  return (
    <div className="flex min-h-[calc(100dvh-4rem-1px)] w-full min-w-0 flex-col bg-background lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row lg:overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/20 px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">
            {model.subjectTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {progress.percent}% · {model.moduleCount} modules · {model.topicCount}{" "}
            topics
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setMobileOpen(true)}
        >
          <ListTree className="size-4" />
          Syllabus
        </Button>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(100vw-1rem,22rem)] gap-0 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>{model.subjectTitle} syllabus</SheetTitle>
          </SheetHeader>
          {sidebar(true)}
        </SheetContent>
      </Sheet>

      {sidebar(false)}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden lg:overflow-y-auto">
        <header className="border-b border-border bg-card/60 px-4 py-4 sm:px-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/explore">Explore</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href={model.overviewHref}>
                  {model.subjectTitle}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{model.topicTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                {model.topicTitle}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>{model.moduleTitle}</span>
                {model.difficulty ? (
                  <Badge variant="outline" className="capitalize">
                    {model.difficulty}
                  </Badge>
                ) : null}
                <span>{model.estimatedMinutes} min read</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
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
            <Button
              type="button"
              size="sm"
              variant={topicSaved ? "default" : "outline"}
              aria-pressed={topicSaved}
              onClick={() =>
                toggleBookmark({
                  id: topicBookmarkId,
                  type: "topic",
                  title: model.topicTitle,
                  href: `/learn/${model.subjectSlug}/${model.topicSlug}`,
                  subjectSlug: model.subjectSlug,
                  topicSlug: model.topicSlug,
                  savedAt: new Date().toISOString(),
                })
              }
            >
              <Bookmark className={topicSaved ? "size-4 fill-current" : "size-4"} />
              {topicSaved ? "Bookmarked" : "Bookmark"}
            </Button>
            <div className="ml-auto flex items-center gap-1">
              {(["sm", "md", "lg"] as const).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-medium uppercase",
                    prefs.fontScale === scale
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                  aria-pressed={prefs.fontScale === scale}
                  onClick={() => setFontScale(scale)}
                >
                  {scale === "sm" ? "A-" : scale === "md" ? "A" : "A+"}
                </button>
              ))}
              <ThemeToggle />
            </div>
          </div>
        </header>

        <article
          className={cn(
            "min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-8",
            fontClass[prefs.fontScale],
          )}
        >
          {panel === "content" && model.lesson ? (
            <LessonDocument
              lesson={model.lesson}
              objectives={model.objectives}
              subjectSlug={model.subjectSlug}
              topicSlug={model.topicSlug}
              bookmarks={bookmarks}
              onToggleBookmark={toggleBookmark}
            />
          ) : null}
          {panel === "content" && !model.lesson ? (
            <div className="max-w-3xl space-y-3">
              <p className="text-lg text-muted-foreground">{model.description}</p>
              <p className="text-sm text-muted-foreground">
                A lesson is not published for this topic yet.
              </p>
            </div>
          ) : null}
          {panel === "notes" ? (
            <NotesPanel
              subjectSlug={model.subjectSlug}
              topicSlug={model.topicSlug}
              subjectTitle={model.subjectTitle}
              topicTitle={model.topicTitle}
            />
          ) : null}
          {panel === "revise" ? <RevisionPanel lesson={model.lesson} /> : null}
          {panel === "questions" ? (
            <QuestionsPanel questions={model.lesson?.questions ?? []} />
          ) : null}
        </article>

        <footer className="sticky bottom-0 z-10 flex flex-col gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:px-8">
          {neighbors.isLast ? (
            <p className="text-sm text-muted-foreground">
              This is the last published topic in {model.subjectTitle}.
              {progress.percent === 100
                ? " Every published topic is marked complete in this browser."
                : ""}
            </p>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!neighbors.previous}
                onClick={() => neighbors.previous && go(neighbors.previous.slug)}
              >
                <ArrowLeft className="size-4" /> Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!neighbors.next}
                onClick={() => neighbors.next && go(neighbors.next.slug)}
              >
                Next <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="flex gap-2">
              {completed ? (
                <Button type="button" variant="ghost" onClick={() => unmark(currentId)}>
                  Mark incomplete
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() => {
                  if (completed) return;
                  mark(currentId);
                  recordActivity({
                    kind: "lesson",
                    ref: currentId,
                    title: model.topicTitle,
                    href: `/learn/${model.subjectSlug}/${model.topicSlug}`,
                    at: new Date().toISOString(),
                  });
                }}
                disabled={completed}
              >
                <CheckCircle2 className="size-4" />
                {completed ? "Completed" : "Mark as completed"}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            <Link href="/notes" className="font-medium text-primary hover:underline">
              Notes
            </Link>
            {" · "}
            <Link
              href="/bookmarks"
              className="font-medium text-primary hover:underline"
            >
              Bookmarks
            </Link>
            {" · saved in this browser"}
          </p>
        </footer>
      </div>
    </div>
  );
}
