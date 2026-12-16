"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  STORAGE_KEYS,
  defaultReadingPrefs,
  deleteNote,
  parseBookmarks,
  parseCompleted,
  parseLastVisited,
  parseNotes,
  parsePrefs,
  parseRecent,
  rememberVisit,
  saveNote,
  toggleBookmark,
  toggleMembership,
  type Bookmark,
  type LearningNote,
  type ReadingPrefs,
  type RecentTopic,
} from "@/lib/learning-storage";

const EVENT = "prepbench-learning";

type Store<T> = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  write: (value: T) => boolean;
};

function createStore<T>(key: string, parse: (raw: string | null) => T, serverValue: T): Store<T> {
  let seen = "\u0000";
  let snapshot = serverValue;
  const listeners = new Set<() => void>();

  const read = () => {
    if (typeof window === "undefined") return serverValue;
    let raw = "";
    try {
      raw = window.localStorage.getItem(key) ?? "";
    } catch {
      raw = "";
    }
    if (raw === seen) return snapshot;
    seen = raw;
    snapshot = parse(raw || null);
    return snapshot;
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      const onChange = () => listener();
      window.addEventListener(EVENT, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        listeners.delete(listener);
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    getSnapshot: read,
    getServerSnapshot: () => serverValue,
    write(value) {
      try {
        const raw = JSON.stringify(value);
        window.localStorage.setItem(key, raw);
        seen = raw;
        snapshot = value;
        listeners.forEach((listener) => listener());
        return true;
      } catch {
        return false;
      }
    },
  };
}

const emptyCompleted: string[] = [];
const emptyBookmarks: Bookmark[] = [];
const emptyNotes: LearningNote[] = [];
const emptyRecent: RecentTopic[] = [];

const completedStore = createStore(STORAGE_KEYS.completed, parseCompleted, emptyCompleted);
const bookmarkStore = createStore(STORAGE_KEYS.bookmarks, parseBookmarks, emptyBookmarks);
const noteStore = createStore(STORAGE_KEYS.notes, parseNotes, emptyNotes);
const recentStore = createStore(STORAGE_KEYS.recent, parseRecent, emptyRecent);
const lastStore = createStore(STORAGE_KEYS.lastVisited, parseLastVisited, null);
const prefStore = createStore(STORAGE_KEYS.prefs, parsePrefs, defaultReadingPrefs);

export function useCompletedTopics() {
  const ids = useSyncExternalStore(completedStore.subscribe, completedStore.getSnapshot, completedStore.getServerSnapshot);
  const toggle = useCallback((id: string) => {
    completedStore.write(toggleMembership(completedStore.getSnapshot(), id));
  }, []);
  const mark = useCallback((id: string) => {
    const current = completedStore.getSnapshot();
    if (!current.includes(id)) completedStore.write([...current, id]);
  }, []);
  const unmark = useCallback((id: string) => {
    completedStore.write(completedStore.getSnapshot().filter((item) => item !== id));
  }, []);
  return { ids, toggle, mark, unmark };
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(bookmarkStore.subscribe, bookmarkStore.getSnapshot, bookmarkStore.getServerSnapshot);
  const toggle = useCallback((bookmark: Bookmark) => {
    bookmarkStore.write(toggleBookmark(bookmarkStore.getSnapshot(), bookmark));
  }, []);
  const remove = useCallback((id: string) => {
    bookmarkStore.write(bookmarkStore.getSnapshot().filter((item) => item.id !== id));
  }, []);
  return { bookmarks, toggle, remove };
}

export function useLearningNotes() {
  const notes = useSyncExternalStore(noteStore.subscribe, noteStore.getSnapshot, noteStore.getServerSnapshot);
  const save = useCallback((note: LearningNote) => noteStore.write(saveNote(noteStore.getSnapshot(), note)), []);
  const remove = useCallback((id: string) => noteStore.write(deleteNote(noteStore.getSnapshot(), id)), []);
  return { notes, save, remove };
}

export function useRecentTopics() {
  const recent = useSyncExternalStore(recentStore.subscribe, recentStore.getSnapshot, recentStore.getServerSnapshot);
  const lastVisited = useSyncExternalStore(lastStore.subscribe, lastStore.getSnapshot, lastStore.getServerSnapshot);
  const visit = useCallback((topic: RecentTopic) => {
    recentStore.write(rememberVisit(recentStore.getSnapshot(), topic));
    lastStore.write(topic);
  }, []);
  return { recent, lastVisited, visit };
}

export function useReadingPrefs() {
  const prefs = useSyncExternalStore(prefStore.subscribe, prefStore.getSnapshot, prefStore.getServerSnapshot);
  const setFontScale = useCallback((fontScale: ReadingPrefs["fontScale"]) => {
    prefStore.write({ fontScale });
  }, []);
  return { prefs, setFontScale };
}

export function clearLearningData(): boolean {
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      window.localStorage.removeItem(key);
    }
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
