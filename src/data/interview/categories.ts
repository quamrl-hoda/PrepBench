import type { InterviewCategoryRecord } from "@/types/interview";

export const interviewCategories: InterviewCategoryRecord[] = [
  {
    name: "Technical interviews",
    slug: "technical",
    description: "Concept questions tied to PrepBench subjects. Answers are published so you can study them.",
    href: "/interview/technical",
    status: "published",
  },
  {
    name: "HR and behavioral",
    slug: "hr",
    description: "How interviewers use personal questions, and how to structure an answer with STAR when the question is about a past event.",
    href: "/interview/hr",
    status: "published",
  },
  {
    name: "DSA interviews",
    slug: "dsa",
    description: "Approaches for classic structures. Coding drills reuse the practice exercises instead of a second copy.",
    href: "/interview/dsa",
    status: "published",
  },
  {
    name: "Mock interview",
    slug: "mock",
    description: "A timed set of published questions. You write answers on this browser. Scores appear only from your self-check or a configured model.",
    href: "/interview/mock",
    status: "published",
  },
  {
    name: "AI interviewer",
    slug: "ai",
    description: "A server-side model can review one answer. If no model is configured, the mock interview still works.",
    href: "/interview/mock",
    status: "published",
  },
  {
    name: "Resume",
    slug: "resume",
    description: "Paste resume text on this browser. Keyword matches are local. A model reads the text only if you ask and a provider is configured.",
    href: "/interview/resume",
    status: "published",
  },
  {
    name: "Projects",
    slug: "projects",
    description: "Prompts for explaining a project you describe. The prompts are templates, not a generated critique.",
    href: "/interview/projects",
    status: "published",
  },
  {
    name: "Roles",
    slug: "roles",
    description: "A role page lists skills and the published questions that already exist for that work.",
    href: "/interview/roles",
    status: "published",
  },
];
