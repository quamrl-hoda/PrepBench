export const STORAGE_KEYS = {
  completed: "prepbench.completedTopics",
  bookmarks: "prepbench.bookmarks",
  notes: "prepbench.notes",
  recent: "prepbench.recentTopics",
  lastVisited: "prepbench.lastVisited",
  prefs: "prepbench.readingPrefs",
} as const;

export const LEARNING_STORAGE_KEYS = Object.values(STORAGE_KEYS);

export type BookmarkType = "subject" | "module" | "topic" | "concept";

export type Bookmark = {
  id: string;
  type: BookmarkType;
  title: string;
  href: string;
  subjectSlug: string;
  topicSlug?: string;
  savedAt: string;
};

export type LearningNote = {
  id: string;
  subjectSlug: string;
  topicSlug: string;
  subjectTitle: string;
  topicTitle: string;
  body: string;
  updatedAt: string;
};

export type RecentTopic = {
  subjectSlug: string;
  topicSlug: string;
  title: string;
  href: string;
  visitedAt: string;
};

export type FontScale = "sm" | "md" | "lg";

export type ReadingPrefs = {
  fontScale: FontScale;
};

export const defaultReadingPrefs: ReadingPrefs = { fontScale: "md" };

const bookmarkTypes = new Set<BookmarkType>(["subject", "module", "topic", "concept"]);
const fontScales = new Set<FontScale>(["sm", "md", "lg"]);

function parsedJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function parseCompleted(raw: string | null): string[] {
  const value = parsedJson(raw);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length < 200);
}

export function parseBookmarks(raw: string | null): Bookmark[] {
  const value = parsedJson(raw);
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.id !== "string" || typeof item.title !== "string" || typeof item.href !== "string") return [];
    if (typeof item.subjectSlug !== "string" || typeof item.savedAt !== "string") return [];
    if (!bookmarkTypes.has(item.type as BookmarkType)) return [];
    if (!item.href.startsWith("/")) return [];
    const topicSlug = typeof item.topicSlug === "string" ? item.topicSlug : undefined;
    return [
      {
        id: item.id,
        type: item.type as BookmarkType,
        title: item.title,
        href: item.href,
        subjectSlug: item.subjectSlug,
        ...(topicSlug ? { topicSlug } : {}),
        savedAt: item.savedAt,
      },
    ];
  });
}

export function parseNotes(raw: string | null): LearningNote[] {
  const value = parsedJson(raw);
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.id !== "string" || typeof item.body !== "string") return [];
    if (typeof item.subjectSlug !== "string" || typeof item.topicSlug !== "string") return [];
    if (typeof item.subjectTitle !== "string" || typeof item.topicTitle !== "string") return [];
    if (typeof item.updatedAt !== "string" || item.body.trim().length === 0) return [];
    return [
      {
        id: item.id,
        subjectSlug: item.subjectSlug,
        topicSlug: item.topicSlug,
        subjectTitle: item.subjectTitle,
        topicTitle: item.topicTitle,
        body: item.body.slice(0, 8000),
        updatedAt: item.updatedAt,
      },
    ];
  });
}

export function parseRecent(raw: string | null): RecentTopic[] {
  const value = parsedJson(raw);
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.subjectSlug !== "string" || typeof item.topicSlug !== "string") return [];
    if (typeof item.title !== "string" || typeof item.href !== "string" || typeof item.visitedAt !== "string") return [];
    if (!item.href.startsWith("/")) return [];
    return [
      {
        subjectSlug: item.subjectSlug,
        topicSlug: item.topicSlug,
        title: item.title,
        href: item.href,
        visitedAt: item.visitedAt,
      },
    ];
  });
}

export function parseLastVisited(raw: string | null): RecentTopic | null {
  const items = parseRecent(raw ? `[${raw}]` : null);
  return items[0] ?? null;
}

export function parsePrefs(raw: string | null): ReadingPrefs {
  const value = parsedJson(raw);
  if (!isRecord(value) || !fontScales.has(value.fontScale as FontScale)) return defaultReadingPrefs;
  return { fontScale: value.fontScale as FontScale };
}

export function toggleMembership(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function toggleBookmark(bookmarks: Bookmark[], bookmark: Bookmark): Bookmark[] {
  if (bookmarks.some((item) => item.id === bookmark.id)) {
    return bookmarks.filter((item) => item.id !== bookmark.id);
  }
  return [bookmark, ...bookmarks];
}

export function saveNote(notes: LearningNote[], note: LearningNote): LearningNote[] {
  const next = notes.filter((item) => item.id !== note.id);
  return [{ ...note, body: note.body.slice(0, 8000) }, ...next];
}

export function deleteNote(notes: LearningNote[], id: string): LearningNote[] {
  return notes.filter((item) => item.id !== id);
}

export function rememberVisit(recent: RecentTopic[], visit: RecentTopic): RecentTopic[] {
  return [visit, ...recent.filter((item) => item.href !== visit.href)].slice(0, 12);
}

export function bookmarkId(type: BookmarkType, subjectSlug: string, extra?: string): string {
  return extra ? `${type}:${subjectSlug}:${extra}` : `${type}:${subjectSlug}`;
}

export function conceptKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
