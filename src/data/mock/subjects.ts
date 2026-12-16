import type { Subject } from "@/types/content";

const jsModules = [
  {
    id: "mod-js-1",
    title: "JavaScript foundations",
    topics: [
      {
        id: "topic-js-types",
        slug: "types-and-coercion",
        title: "Types & coercion",
        durationMinutes: 18,
        summary: "Primitive types, truthy/falsy, and safe comparisons.",
        content:
          "JavaScript's type system is dynamic. Understand `typeof`, implicit coercion, and when to prefer `===` over `==`. Use explicit conversion at API boundaries.",
      },
      {
        id: "topic-js-scope",
        slug: "scope-and-closures",
        title: "Scope & closures",
        durationMinutes: 22,
        summary: "Lexical scope, closures, and module patterns.",
        content:
          "Functions close over their lexical environment. Closures enable data privacy and factory patterns. Review `let`/`const` block scope vs function scope.",
      },
      {
        id: "topic-js-async",
        slug: "async-await",
        title: "Async / await",
        durationMinutes: 25,
        summary: "Promises, async functions, and error handling.",
        content:
          "Model asynchronous work with Promises. `async`/`await` improves readability; always handle rejections with try/catch or `.catch()`.",
      },
    ],
  },
  {
    id: "mod-js-2",
    title: "Browser & DOM",
    topics: [
      {
        id: "topic-js-dom",
        slug: "dom-essentials",
        title: "DOM essentials",
        durationMinutes: 20,
        summary: "Selecting nodes, events, and rendering updates.",
        content:
          "The DOM is a tree. Prefer event delegation for lists. Batch reads and writes to avoid layout thrashing.",
      },
      {
        id: "topic-js-events",
        slug: "event-loop",
        title: "Event loop",
        durationMinutes: 24,
        summary: "Macrotasks, microtasks, and rendering phases.",
        content:
          "The event loop orders call stack, microtask queue, and macrotask queue. Knowing this explains async ordering bugs.",
      },
    ],
  },
  {
    id: "mod-js-3",
    title: "Modern tooling",
    topics: [
      {
        id: "topic-js-modules",
        slug: "es-modules",
        title: "ES modules",
        durationMinutes: 16,
        summary: "Import/export, tree shaking, and bundlers.",
        content:
          "ES modules are static and enable tree shaking. Dynamic `import()` supports code splitting in Next.js and Vite.",
      },
    ],
  },
];

export const subjects: Subject[] = [
  {
    id: "sub-js",
    slug: "javascript-mastery",
    name: "JavaScript Mastery",
    categoryId: "cat-dev",
    description:
      "From language fundamentals to async patterns and modern module systems.",
    difficulty: "intermediate",
    moduleCount: 3,
    topicCount: 6,
    progressPercent: 42,
    modules: jsModules,
    tags: ["Frontend", "Language", "Web"],
  },
  {
    id: "sub-react",
    slug: "react-patterns",
    name: "React Patterns",
    categoryId: "cat-dev",
    description: "Components, hooks, composition, and performance habits.",
    difficulty: "intermediate",
    moduleCount: 2,
    topicCount: 5,
    progressPercent: 18,
    modules: [
      {
        id: "mod-react-1",
        title: "Hooks in depth",
        topics: [
          {
            id: "topic-react-state",
            slug: "state-management",
            title: "State management",
            durationMinutes: 20,
            summary: "useState, useReducer, and lifting state.",
            content: "Colocate state. Reach for useReducer when transitions are complex.",
          },
        ],
      },
    ],
    tags: ["React", "UI"],
  },
  {
    id: "sub-dsa",
    slug: "dsa-essentials",
    name: "DSA Essentials",
    categoryId: "cat-dsa",
    description: "Arrays, trees, graphs, and classic interview patterns.",
    difficulty: "intermediate",
    moduleCount: 3,
    topicCount: 12,
    progressPercent: 8,
    modules: [
      {
        id: "mod-dsa-1",
        title: "Arrays & hashing",
        topics: [
          {
            id: "topic-dsa-two-sum",
            slug: "two-sum-patterns",
            title: "Two-sum patterns",
            durationMinutes: 15,
            summary: "Hash maps for O(n) lookups.",
            content: "Trade space for time with a frequency or complement map.",
          },
        ],
      },
    ],
    tags: ["Interviews", "Algorithms"],
  },
  {
    id: "sub-sys",
    slug: "system-design-basics",
    name: "System Design Basics",
    categoryId: "cat-sys",
    description: "Load balancing, caching, databases, and CAP tradeoffs.",
    difficulty: "advanced",
    moduleCount: 2,
    topicCount: 8,
    progressPercent: 0,
    modules: [
      {
        id: "mod-sys-1",
        title: "Building blocks",
        topics: [
          {
            id: "topic-sys-lb",
            slug: "load-balancing",
            title: "Load balancing",
            durationMinutes: 18,
            summary: "L4 vs L7, health checks, and stickiness.",
            content: "Distribute traffic with L7 routers for HTTP-aware routing.",
          },
        ],
      },
    ],
    tags: ["Architecture", "Scale"],
  },
];