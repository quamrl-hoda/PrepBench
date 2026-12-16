import type { PracticeQuestion, PracticeSet } from "@/types/content";

export const practiceSets: PracticeSet[] = [
  {
    id: "ps-js-1",
    title: "JavaScript quick drills",
    subjectSlug: "javascript-mastery",
    questionCount: 3,
    difficulty: "intermediate",
    estimatedMinutes: 15,
  },
  {
    id: "ps-dsa-1",
    title: "Array patterns",
    subjectSlug: "dsa-essentials",
    questionCount: 2,
    difficulty: "beginner",
    estimatedMinutes: 10,
  },
];

export const practiceQuestions: PracticeQuestion[] = [
  {
    id: "pq-1",
    setId: "ps-js-1",
    prompt: "What is the result of `typeof null` in JavaScript?",
    options: ["'null'", "'object'", "'undefined'", "'number'"],
    correctIndex: 1,
    explanation: "A long-standing quirk: `typeof null` returns 'object'.",
  },
  {
    id: "pq-2",
    setId: "ps-js-1",
    prompt: "Which comparison avoids type coercion?",
    options: ["==", "=", "===", "Object.is only"],
    correctIndex: 2,
    explanation: "Strict equality `===` does not coerce operands.",
  },
  {
    id: "pq-3",
    setId: "ps-js-1",
    prompt: "Microtasks run before the next:",
    options: ["macrotask", "paint", "network idle", "module eval"],
    correctIndex: 0,
    explanation: "Microtasks drain before the next macrotask in the event loop.",
  },
  {
    id: "pq-4",
    setId: "ps-dsa-1",
    prompt: "Two-sum with a hash map is typically:",
    options: ["O(n²) time", "O(n) time", "O(log n) time", "O(1) time"],
    correctIndex: 1,
    explanation: "Single pass with map lookups averages O(n) time.",
  },
];