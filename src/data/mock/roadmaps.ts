import type { CareerRoadmap } from "@/types/content";

export const careerRoadmaps: CareerRoadmap[] = [
  {
    id: "rm-fe",
    slug: "frontend-engineer",
    title: "Frontend engineer path",
    description: "HTML → CSS → JavaScript → React → performance & testing.",
    steps: [
      {
        id: "s1",
        title: "Web foundations",
        description: "Semantics, accessibility, responsive layout.",
        durationWeeks: 4,
      },
      {
        id: "s2",
        title: "JavaScript depth",
        description: "Async, modules, tooling, TypeScript basics.",
        durationWeeks: 6,
      },
      {
        id: "s3",
        title: "React & ecosystem",
        description: "Hooks, routing, state, Next.js patterns.",
        durationWeeks: 8,
      },
    ],
  },
  {
    id: "rm-be",
    slug: "backend-engineer",
    title: "Backend engineer path",
    description: "APIs, databases, caching, observability.",
    steps: [
      {
        id: "s1",
        title: "HTTP & REST",
        description: "Design crisp APIs and status semantics.",
        durationWeeks: 3,
      },
      {
        id: "s2",
        title: "Data modeling",
        description: "SQL, indexes, migrations, transactions.",
        durationWeeks: 6,
      },
    ],
  },
];