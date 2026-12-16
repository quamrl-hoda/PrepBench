"use client";

import { useCallback, useSyncExternalStore } from "react";

export type PracticeAttempt = {
  slug: string;
  subjectSlug: string;
  subjectTitle: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: string;
  correct: boolean;
  at: string;
};

export type PracticeHistoryItem = {
  id: string;
  kind: "exercise" | "quiz" | "mcq";
  slug: string;
  title: string;
  score: number;
  total: number;
  accuracy: number;
  at: string;
  /** Exercise rows written before this field existed were accepted submissions. */
  accepted?: boolean;
};

type State = {
  solved: string[];
  history: PracticeHistoryItem[];
  drafts: Record<string, string>;
  language: string;
  bookmarks: string[];
  lastExercise: string;
  attempts: PracticeAttempt[];
};

const empty: State = {
  solved: [],
  history: [],
  drafts: {},
  language: "python",
  bookmarks: [],
  lastExercise: "",
  attempts: [],
};

const storageKeys = {
  solved: "prepbench.practice.solved",
  history: "prepbench.practice.history",
  drafts: "prepbench.practice.drafts",
  language: "prepbench.practice.language",
  bookmarks: "prepbench.practice.bookmarks",
  lastExercise: "prepbench.practice.lastExercise",
  attempts: "prepbench.practice.attempts",
} as const;

const listeners = new Set<() => void>();
let cached = empty;

function emit() {
  cached = readState();
  hydrated = true;
  for (const listener of listeners) listener();
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function readState(): State {
  if (typeof window === "undefined") return empty;
  const solved = read("solved", empty.solved, isStringArray);
  const bookmarks = read("bookmarks", empty.bookmarks, isStringArray);
  const languageRaw = window.localStorage.getItem(storageKeys.language);
  const language = languageRaw && /^[a-z]+$/.test(languageRaw) ? languageRaw : "python";
  const lastExercise = window.localStorage.getItem(storageKeys.lastExercise) ?? "";
  return {
    solved,
    bookmarks,
    language,
    lastExercise,
    history: read("history", empty.history, isHistory),
    drafts: read("drafts", empty.drafts, isDrafts),
    attempts: read("attempts", empty.attempts, isAttempts),
  };
}

function read<T>(
  key: keyof typeof storageKeys,
  fallback: T,
  check: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(storageKeys[key]);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return check(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function isHistory(value: unknown): value is PracticeHistoryItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof (item as PracticeHistoryItem).slug === "string" &&
        typeof (item as PracticeHistoryItem).title === "string",
    )
  );
}

function isDrafts(value: unknown): value is Record<string, string> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isAttempts(value: unknown): value is PracticeAttempt[] {
  return (
    Array.isArray(value) && value.every((item) => item && typeof item.slug === "string")
  );
}

let hydrated = false;

function getSnapshot(): State {
  if (!hydrated && typeof window !== "undefined") {
    cached = readState();
    hydrated = true;
  }
  return cached;
}

function getServerSnapshot(): State {
  return empty;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  cached = readState();
  const onStorage = () => emit();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(key: keyof typeof storageKeys, value: unknown) {
  window.localStorage.setItem(
    storageKeys[key],
    typeof value === "string" ? value : JSON.stringify(value),
  );
  emit();
}

export function usePracticeStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLanguage = useCallback(
    (language: string) => write("language", language),
    [],
  );
  const saveDraft = useCallback((key: string, code: string) => {
    const drafts = { ...readState().drafts, [key]: code };
    write("drafts", drafts);
  }, []);
  const rememberExercise = useCallback(
    (slug: string) => write("lastExercise", slug),
    [],
  );
  const markSolved = useCallback((slug: string) => {
    const solved = new Set(readState().solved);
    solved.add(slug);
    write("solved", [...solved]);
  }, []);
  const toggleBookmark = useCallback((slug: string) => {
    const current = new Set(readState().bookmarks);
    if (current.has(slug)) current.delete(slug);
    else current.add(slug);
    write("bookmarks", [...current]);
  }, []);
  const addHistory = useCallback((item: PracticeHistoryItem) => {
    write("history", [item, ...readState().history].slice(0, 30));
  }, []);
  const addAttempts = useCallback((items: PracticeAttempt[]) => {
    write("attempts", [...items, ...readState().attempts].slice(0, 200));
  }, []);
  const clearPracticeData = useCallback(() => {
    for (const key of Object.values(storageKeys)) window.localStorage.removeItem(key);
    emit();
  }, []);

  return {
    ...state,
    setLanguage,
    saveDraft,
    rememberExercise,
    markSolved,
    toggleBookmark,
    addHistory,
    addAttempts,
    clearPracticeData,
  };
}
