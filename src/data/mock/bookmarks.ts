import type { BookmarkItem } from "@/types/content";

export const mockBookmarks: BookmarkItem[] = [
  {
    id: "bm-1",
    type: "topic",
    title: "Scope & closures",
    href: "/learn/javascript-mastery/topic-js-scope",
    savedAt: "2025-12-15",
  },
  {
    id: "bm-2",
    type: "subject",
    title: "DSA Essentials",
    href: "/subjects/dsa-essentials",
    savedAt: "2025-12-11",
  },
  {
    id: "bm-3",
    type: "roadmap",
    title: "Frontend engineer path",
    href: "/roadmaps",
    savedAt: "2025-12-08",
  },
];