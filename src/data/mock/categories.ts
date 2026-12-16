import type { Category } from "@/types/content";

export const categories: Category[] = [
  {
    id: "cat-dev",
    slug: "development",
    name: "Software Development",
    description: "Languages, frameworks, and full-stack fundamentals.",
    icon: "code",
    subjectCount: 4,
  },
  {
    id: "cat-dsa",
    slug: "data-structures",
    name: "Data Structures & Algorithms",
    description: "Problem patterns, complexity, and interview staples.",
    icon: "binary",
    subjectCount: 2,
  },
  {
    id: "cat-sys",
    slug: "system-design",
    name: "System Design",
    description: "Architecture, scalability, and distributed systems.",
    icon: "network",
    subjectCount: 2,
  },
  {
    id: "cat-career",
    slug: "career",
    name: "Career & Interviews",
    description: "Behavioral prep, resumes, and negotiation.",
    icon: "briefcase",
    subjectCount: 2,
  },
];