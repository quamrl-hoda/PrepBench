"use client";

import { Bookmark, CheckCircle2, ChevronDown, ChevronRight, Circle, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { bookmarkId, type Bookmark as BookmarkRecord } from "@/lib/learning-storage";
import { moduleCompletion } from "@/lib/learning-progress";
import { cn } from "@/lib/utils";
import type { SyllabusModule, SyllabusTopic } from "@/types/curriculum";

type SyllabusSidebarProps = {
  subjectName: string;
  subjectDescription: string;
  moduleCount: number;
  topicCount: number;
  progressPercent: number;
  completedCount: number;
  modules: SyllabusModule[];
  activeTopicSlug: string;
  completedIds: Set<string>;
  subjectSlug: string;
  overviewHref: string;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (bookmark: BookmarkRecord) => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  embedded?: boolean;
};

export function SyllabusSidebar({
  subjectName,
  subjectDescription,
  moduleCount,
  topicCount,
  progressPercent,
  completedCount,
  modules,
  activeTopicSlug,
  completedIds,
  subjectSlug,
  overviewHref,
  bookmarks,
  onToggleBookmark,
  collapsed = false,
  onToggleCollapsed,
  embedded = false,
}: SyllabusSidebarProps) {
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      modules.map((module) => [
        module.id,
        module.topics.some((topic) => topic.slug === activeTopicSlug) || modules.length <= 4,
      ]),
    ),
  );
  const [query, setQuery] = useState("");
  const subjectBookmarkId = bookmarkId("subject", subjectSlug);
  const subjectSaved = bookmarks.some((bookmark) => bookmark.id === subjectBookmarkId);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules;
    return modules
      .map((mod) => ({
        ...mod,
        topics: mod.topics.filter((topic) => topic.title.toLowerCase().includes(q)),
      }))
      .filter((mod) => mod.topics.length > 0);
  }, [modules, query]);

  if (collapsed && !embedded) {
    return (
      <aside className="hidden h-full w-12 shrink-0 border-r border-border bg-muted/20 lg:block">
        <button
          type="button"
          className="flex size-12 items-center justify-center text-muted-foreground hover:bg-muted"
          onClick={onToggleCollapsed}
          aria-label="Expand syllabus"
        >
          <ChevronRight className="size-4" />
        </button>
      </aside>
    );
  }

  const body = (
    <>
      <div className="shrink-0 border-b border-border p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-semibold leading-tight">{subjectName}</h2>
            {subjectDescription ? (
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">{subjectDescription}</p>
            ) : null}
            <p className="mt-2 text-xs text-muted-foreground">
              {moduleCount} modules · {topicCount} topics
            </p>
          </div>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-pressed={subjectSaved}
              aria-label={subjectSaved ? "Remove subject bookmark" : "Bookmark subject"}
              onClick={() =>
                onToggleBookmark({
                  id: subjectBookmarkId,
                  type: "subject",
                  title: subjectName,
                  href: overviewHref,
                  subjectSlug,
                  savedAt: new Date().toISOString(),
                })
              }
            >
              <Bookmark className={subjectSaved ? "size-4 fill-current text-primary" : "size-4"} />
            </button>
            {onToggleCollapsed && !embedded ? (
              <button
                type="button"
                className="hidden rounded-md p-1 text-muted-foreground hover:bg-muted lg:inline-flex"
                onClick={onToggleCollapsed}
                aria-label="Collapse syllabus"
              >
                <ChevronDown className="size-4 rotate-90" />
              </button>
            ) : null}
          </div>
        </div>
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>Progress on this browser</span>
            <span>
              {completedCount}/{topicCount}
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Learning progress"
          >
            <div className="h-full bg-primary" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Saved in this browser only.</p>
        </div>
        <Link href={overviewHref} className="mt-3 inline-flex text-sm font-medium text-primary hover:underline">
          View full syllabus
        </Link>
        <div className="relative mt-3">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search topics"
            className="h-9 pl-9"
            aria-label="Search topics"
          />
        </div>
      </div>
      <div className={cn("min-h-0 flex-1 overflow-y-auto", embedded ? "h-[calc(100dvh-16rem)]" : "")}>
        {filtered.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No topics match that search.</p>
        ) : (
          <ul className="space-y-1 p-2">
            {filtered.map((mod) => {
              const source = modules.find((item) => item.id === mod.id) ?? mod;
              const progress = moduleCompletion(
                subjectSlug,
                source.topics.map((topic) => topic.slug),
                completedIds,
              );
              const moduleBookmark = bookmarkId("module", subjectSlug, mod.slug);
              const moduleSaved = bookmarks.some((bookmark) => bookmark.id === moduleBookmark);
              const open = query.trim() ? true : openModules[mod.id];
              return (
                <li key={mod.id}>
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium hover:bg-muted"
                      aria-expanded={open}
                    >
                      {open ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2">
                          {mod.order}. {mod.title}
                        </span>
                        <span className="block text-xs font-normal text-muted-foreground">
                          {progress.complete ? "Module complete" : `${progress.done}/${progress.total} topics`}
                        </span>
                      </span>
                      {progress.complete ? <CheckCircle2 className="size-4 shrink-0 text-primary" /> : null}
                    </button>
                    <button
                      type="button"
                      className="mt-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-pressed={moduleSaved}
                      aria-label={moduleSaved ? `Remove bookmark for ${mod.title}` : `Bookmark ${mod.title}`}
                      onClick={() =>
                        onToggleBookmark({
                          id: moduleBookmark,
                          type: "module",
                          title: mod.title,
                          href: mod.topics[0] ? `/learn/${subjectSlug}/${mod.topics[0].slug}` : overviewHref,
                          subjectSlug,
                          savedAt: new Date().toISOString(),
                        })
                      }
                    >
                      <Bookmark className={moduleSaved ? "size-4 fill-current text-primary" : "size-4"} />
                    </button>
                  </div>
                  {open ? (
                    <ul className="mb-2 ml-2 space-y-0.5 border-l border-border pl-2">
                      {mod.topics.map((topic) => (
                        <TopicLink
                          key={topic.slug}
                          topic={topic}
                          subjectSlug={subjectSlug}
                          active={topic.slug === activeTopicSlug}
                          completed={completedIds.has(`${subjectSlug}:${topic.slug}`)}
                        />
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );

  if (embedded) return <div className="flex h-full flex-col bg-background">{body}</div>;

  return (
    <aside className="hidden h-full min-h-0 w-80 shrink-0 flex-col overflow-hidden border-r border-border bg-muted/15 lg:flex">
      {body}
    </aside>
  );
}

function TopicLink({
  topic,
  subjectSlug,
  active,
  completed,
}: {
  topic: SyllabusTopic;
  subjectSlug: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <li>
      <Link
        href={`/learn/${subjectSlug}/${topic.slug}`}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-start gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
          active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {completed ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : (
          <Circle className="mt-0.5 size-4 shrink-0 opacity-40" />
        )}
        <span className="min-w-0">
          <span className="line-clamp-2">
            {topic.order}. {topic.title}
          </span>
          <span className="block text-xs capitalize opacity-80">{topic.difficulty}</span>
        </span>
      </Link>
    </li>
  );
}
