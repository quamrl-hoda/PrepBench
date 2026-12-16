"use client";

import { CheckCircle2, ChevronDown, ChevronRight, Circle, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Module, Topic } from "@/types/content";

type SyllabusSidebarProps = {
  subjectName: string;
  moduleCount: number;
  modules: Module[];
  activeTopicId: string;
  completedIds: Set<string>;
  subjectSlug: string;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
};

export function SyllabusSidebar({
  subjectName,
  moduleCount,
  modules,
  activeTopicId,
  completedIds,
  subjectSlug,
  collapsed = false,
  onToggleCollapsed,
}: SyllabusSidebarProps) {
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(modules.map((m) => [m.id, true])),
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules;
    return modules
      .map((mod) => ({
        ...mod,
        topics: mod.topics.filter((t) => t.title.toLowerCase().includes(q)),
      }))
      .filter((mod) => mod.topics.length > 0);
  }, [modules, query]);

  const toggleModule = (id: string) => {
    setOpenModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (collapsed) {
    return (
      <aside className="hidden w-12 shrink-0 border-r border-border bg-muted/20 lg:block">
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

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-muted/15 lg:w-80 lg:border-r lg:border-b-0">
      <div className="border-b border-border p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold leading-tight">{subjectName}</h2>
            <p className="text-xs text-muted-foreground">{moduleCount} modules</p>
          </div>
          {onToggleCollapsed ? (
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
        <div className="relative mt-3">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics"
            className="h-9 pl-9"
            aria-label="Search topics"
          />
        </div>
      </div>
      <ScrollArea className="h-[min(420px,50vh)] lg:h-[calc(100vh-13rem)]">
        <ul className="space-y-1 p-2">
          {filtered.map((mod) => (
            <li key={mod.id}>
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium hover:bg-muted"
              >
                {openModules[mod.id] ? (
                  <ChevronDown className="size-4 shrink-0" />
                ) : (
                  <ChevronRight className="size-4 shrink-0" />
                )}
                {mod.title}
              </button>
              {openModules[mod.id] ? (
                <ul className="mb-2 ml-2 space-y-0.5 border-l border-border pl-2">
                  {mod.topics.map((topic) => (
                    <TopicLink
                      key={topic.id}
                      topic={topic}
                      subjectSlug={subjectSlug}
                      active={topic.id === activeTopicId}
                      completed={completedIds.has(topic.id)}
                    />
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </aside>
  );
}

function TopicLink({
  topic,
  subjectSlug,
  active,
  completed,
}: {
  topic: Topic;
  subjectSlug: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <li>
      <Link
        href={`/learn/${subjectSlug}/${topic.id}`}
        className={cn(
          "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
          active
            ? "bg-primary/10 font-medium text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {completed ? (
          <CheckCircle2 className="size-4 shrink-0 text-primary" />
        ) : (
          <Circle className="size-4 shrink-0 opacity-40" />
        )}
        <span className="line-clamp-2">{topic.title}</span>
      </Link>
    </li>
  );
}