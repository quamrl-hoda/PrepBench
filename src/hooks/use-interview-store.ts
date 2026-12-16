"use client";

import { useCallback, useSyncExternalStore } from "react";

export type StoredInterviewQuestion = {
  slug: string;
  title: string;
  questionText: string;
  answer: string;
  subjectTitle: string;
  difficulty: string;
  questionType: string;
};

export type StoredEvaluation = {
  source: "model";
  technicalAccuracy: number;
  relevance: number;
  clarity: number;
  communication: number;
  structure: number;
  problemSolving: number;
  missingConcepts: string[];
  improvements: string[];
  strongerExample: string;
  revisionTopics: string[];
};

export type InterviewSession = {
  id: string;
  roleSlug: string;
  kind: string;
  difficulty: string;
  durationMinutes: number;
  startedAt: string;
  submittedAt?: string;
  index: number;
  questions: StoredInterviewQuestion[];
  answers: Record<string, string>;
  marked: string[];
  selfRatings: Record<string, number>;
  evaluations: Record<string, StoredEvaluation>;
};

export type InterviewPreferences = {
  roleSlug: string;
  kind: string;
  difficulty: string;
  count: number;
  durationMinutes: number;
};

type State = {
  completed: string[];
  bookmarks: string[];
  recent: string[];
  sessions: InterviewSession[];
  roleSlug: string;
  preferences: InterviewPreferences;
  resumeDraft: string;
};

const defaultPreferences: InterviewPreferences = {
  roleSlug: "software-engineer",
  kind: "mixed",
  difficulty: "",
  count: 3,
  durationMinutes: 20,
};

const empty: State = {
  completed: [],
  bookmarks: [],
  recent: [],
  sessions: [],
  roleSlug: "",
  preferences: defaultPreferences,
  resumeDraft: "",
};

const storageKeys = {
  completed: "prepbench.interview.completed",
  bookmarks: "prepbench.interview.bookmarks",
  recent: "prepbench.interview.recent",
  sessions: "prepbench.interview.sessions",
  roleSlug: "prepbench.interview.role",
  preferences: "prepbench.interview.preferences",
  resumeDraft: "prepbench.interview.resume",
} as const;

const listeners = new Set<() => void>();
let cached = empty;
let hydrated = false;

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isSession(value: unknown): value is InterviewSession {
  if (!value || typeof value !== "object") return false;
  const item = value as InterviewSession;
  return typeof item.id === "string" && Array.isArray(item.questions) && typeof item.answers === "object";
}

function read<T>(key: keyof typeof storageKeys, fallback: T, check: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(storageKeys[key]);
    if (!raw) return fallback;
    if (key === "roleSlug" || key === "resumeDraft") return (check(raw) ? raw : fallback) as T;
    const parsed = JSON.parse(raw) as unknown;
    return check(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readState(): State {
  if (typeof window === "undefined") return empty;
  const preferences = read("preferences", defaultPreferences, (value): value is InterviewPreferences => {
    return Boolean(value) && typeof value === "object" && typeof (value as InterviewPreferences).kind === "string";
  });
  return {
    completed: read("completed", empty.completed, isStringArray),
    bookmarks: read("bookmarks", empty.bookmarks, isStringArray),
    recent: read("recent", empty.recent, isStringArray),
    sessions: read("sessions", empty.sessions, (value): value is InterviewSession[] => Array.isArray(value) && value.every(isSession)),
    roleSlug: read("roleSlug", "", (value): value is string => typeof value === "string" && value.length < 80),
    preferences: { ...defaultPreferences, ...preferences },
    resumeDraft: read("resumeDraft", "", (value): value is string => typeof value === "string"),
  };
}

function emit() {
  cached = readState();
  hydrated = true;
  for (const listener of listeners) listener();
}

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
  const onStorage = () => emit();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(key: keyof typeof storageKeys, value: unknown) {
  const stored = key === "roleSlug" || key === "resumeDraft" ? String(value ?? "") : JSON.stringify(value);
  window.localStorage.setItem(storageKeys[key], stored);
  emit();
}

function updateSession(id: string, change: (session: InterviewSession) => InterviewSession) {
  const sessions = readState().sessions.map((session) => (session.id === id ? change(session) : session));
  write("sessions", sessions);
}

export function useInterviewStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleBookmark = useCallback((slug: string) => {
    const current = new Set(readState().bookmarks);
    if (current.has(slug)) current.delete(slug);
    else current.add(slug);
    write("bookmarks", [...current]);
  }, []);

  const markCompleted = useCallback((slug: string) => {
    const current = new Set(readState().completed);
    current.add(slug);
    const recent = [slug, ...readState().recent.filter((item) => item !== slug)].slice(0, 12);
    write("completed", [...current]);
    write("recent", recent);
  }, []);

  const rememberQuestion = useCallback((slug: string) => {
    write("recent", [slug, ...readState().recent.filter((item) => item !== slug)].slice(0, 12));
  }, []);

  const setRole = useCallback((roleSlug: string) => write("roleSlug", roleSlug), []);

  const setPreferences = useCallback((preferences: InterviewPreferences) => write("preferences", preferences), []);

  const saveResumeDraft = useCallback((text: string) => write("resumeDraft", text.slice(0, 12000)), []);

  const clearResumeDraft = useCallback(() => {
    window.localStorage.removeItem(storageKeys.resumeDraft);
    emit();
  }, []);

  const startSession = useCallback((session: InterviewSession) => {
    write("sessions", [session, ...readState().sessions.filter((item) => item.id !== session.id)].slice(0, 12));
  }, []);

  const saveAnswer = useCallback((id: string, slug: string, answer: string) => {
    updateSession(id, (session) => ({ ...session, answers: { ...session.answers, [slug]: answer } }));
  }, []);

  const setIndex = useCallback((id: string, index: number) => {
    updateSession(id, (session) => ({ ...session, index }));
  }, []);

  const toggleMarked = useCallback((id: string, slug: string) => {
    updateSession(id, (session) => {
      const marked = new Set(session.marked);
      if (marked.has(slug)) marked.delete(slug);
      else marked.add(slug);
      return { ...session, marked: [...marked] };
    });
  }, []);

  const setSelfRating = useCallback((id: string, slug: string, rating: number) => {
    updateSession(id, (session) => ({ ...session, selfRatings: { ...session.selfRatings, [slug]: rating } }));
  }, []);

  const setEvaluation = useCallback((id: string, slug: string, evaluation: StoredEvaluation) => {
    updateSession(id, (session) => ({ ...session, evaluations: { ...session.evaluations, [slug]: evaluation } }));
  }, []);

  const submitSession = useCallback((id: string) => {
    const session = readState().sessions.find((item) => item.id === id);
    updateSession(id, (current) => ({ ...current, submittedAt: current.submittedAt ?? new Date().toISOString() }));
    if (!session) return;
    const answered = session.questions.filter((question) => (session.answers[question.slug] ?? "").trim().length > 0);
    const completed = new Set(readState().completed);
    for (const question of answered) completed.add(question.slug);
    const recent = [...answered.map((question) => question.slug), ...readState().recent];
    write("completed", [...completed]);
    write("recent", [...new Set(recent)].slice(0, 12));
  }, []);

  const clearInterviewData = useCallback(() => {
    for (const key of Object.values(storageKeys)) window.localStorage.removeItem(key);
    emit();
  }, []);

  return {
    ...state,
    toggleBookmark,
    markCompleted,
    rememberQuestion,
    setRole,
    setPreferences,
    saveResumeDraft,
    clearResumeDraft,
    startSession,
    saveAnswer,
    setIndex,
    toggleMarked,
    setSelfRating,
    setEvaluation,
    submitSession,
    clearInterviewData,
  };
}
