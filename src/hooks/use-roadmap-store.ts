"use client";

import { useCallback, useSyncExternalStore } from "react";

type State = {
  followed: string[];
  bookmarks: string[];
  checks: Record<string, string[]>;
  projects: Record<string, string[]>;
  notes: Record<string, string>;
  lastStage: Record<string, string>;
  lastRoadmap: string;
};

const empty: State = {
  followed: [],
  bookmarks: [],
  checks: {},
  projects: {},
  notes: {},
  lastStage: {},
  lastRoadmap: "",
};

const key = "prepbench.roadmap.progress";
const listeners = new Set<() => void>();
let cached = empty;
let hydrated = false;

function isState(value: unknown): value is State {
  if (!value || typeof value !== "object") return false;
  const item = value as State;
  return (
    Array.isArray(item.followed) &&
    Array.isArray(item.bookmarks) &&
    typeof item.checks === "object"
  );
}

function readState(): State {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as unknown;
    if (!isState(parsed)) return empty;
    return {
      ...empty,
      ...parsed,
      notes: parsed.notes ?? {},
      lastStage: parsed.lastStage ?? {},
      projects: parsed.projects ?? {},
    };
  } catch {
    return empty;
  }
}

function emit() {
  cached = readState();
  hydrated = true;
  for (const listener of listeners) listener();
}

function getSnapshot() {
  if (!hydrated && typeof window !== "undefined") {
    cached = readState();
    hydrated = true;
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => emit();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: State) {
  window.localStorage.setItem(key, JSON.stringify(next));
  emit();
}

function toggleList(list: string[], slug: string) {
  return list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug];
}

export function useRoadmapStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => empty);
  const patch = useCallback(
    (change: (current: State) => State) => write(change(readState())),
    [],
  );
  const toggleFollow = useCallback(
    (slug: string) =>
      patch((current) => ({
        ...current,
        followed: toggleList(current.followed, slug),
        lastRoadmap: slug,
      })),
    [patch],
  );
  const toggleBookmark = useCallback(
    (slug: string) =>
      patch((current) => ({
        ...current,
        bookmarks: toggleList(current.bookmarks, slug),
      })),
    [patch],
  );
  const toggleCheck = useCallback(
    (slug: string, id: string) => {
      patch((current) => {
        const list = current.checks[slug] ?? [];
        const next = list.includes(id)
          ? list.filter((item) => item !== id)
          : [...list, id];
        return {
          ...current,
          checks: { ...current.checks, [slug]: next },
          lastRoadmap: slug,
        };
      });
    },
    [patch],
  );
  const setStageChecks = useCallback(
    (slug: string, stageSlug: string, ids: string[], complete: boolean) => {
      patch((current) => {
        const list = new Set(current.checks[slug] ?? []);
        for (const id of ids) {
          if (complete) list.add(id);
          else list.delete(id);
        }
        return {
          ...current,
          checks: { ...current.checks, [slug]: [...list] },
          lastStage: { ...current.lastStage, [slug]: stageSlug },
          lastRoadmap: slug,
        };
      });
    },
    [patch],
  );
  const toggleProject = useCallback(
    (slug: string, projectSlug: string) => {
      patch((current) => {
        const list = current.projects[slug] ?? [];
        const next = list.includes(projectSlug)
          ? list.filter((item) => item !== projectSlug)
          : [...list, projectSlug];
        return {
          ...current,
          projects: { ...current.projects, [slug]: next },
          lastRoadmap: slug,
        };
      });
    },
    [patch],
  );
  const saveNote = useCallback(
    (slug: string, note: string) =>
      patch((current) => ({
        ...current,
        notes: { ...current.notes, [slug]: note.slice(0, 4000) },
      })),
    [patch],
  );
  const visitStage = useCallback(
    (slug: string, stageSlug: string) => {
      patch((current) => ({
        ...current,
        lastStage: { ...current.lastStage, [slug]: stageSlug },
        lastRoadmap: slug,
      }));
    },
    [patch],
  );
  const clearRoadmaps = useCallback(() => write(empty), []);
  const resetRoadmap = useCallback(
    (slug: string) => {
      patch((current) => ({
        ...current,
        checks: { ...current.checks, [slug]: [] },
        projects: { ...current.projects, [slug]: [] },
        lastStage: { ...current.lastStage, [slug]: "" },
      }));
    },
    [patch],
  );
  return {
    ...state,
    toggleFollow,
    toggleBookmark,
    toggleCheck,
    setStageChecks,
    toggleProject,
    saveNote,
    visitStage,
    resetRoadmap,
    clearRoadmaps,
  };
}
