import type { NoteItem } from "@/types/content";

export const mockNotes: NoteItem[] = [
  {
    id: "note-1",
    topicId: "topic-js-scope",
    subjectSlug: "javascript-mastery",
    title: "Closure cheat sheet",
    excerpt: "Factories, memoization, and React stale closure pitfalls.",
    updatedAt: "2025-12-14",
  },
  {
    id: "note-2",
    topicId: "topic-js-async",
    subjectSlug: "javascript-mastery",
    title: "Promise.race vs all",
    excerpt: "When to parallelize vs fail-fast; timeout patterns.",
    updatedAt: "2025-12-12",
  },
  {
    id: "note-3",
    topicId: "topic-dsa-two-sum",
    subjectSlug: "dsa-essentials",
    title: "Two-sum variants",
    excerpt: "Sorted array two pointers vs unsorted hash map.",
    updatedAt: "2025-12-10",
  },
];