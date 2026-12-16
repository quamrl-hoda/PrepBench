import type { LandingCategoryCard, LandingCourse } from "@/types/landing";

export const landingCourses: LandingCourse[] = [
  {
    id: "lc-1",
    slug: "javascript-mastery",
    category: "Development",
    categoryTone: "sky",
    level: "INTERMEDIATE",
    title: "Master JavaScript for Modern Web",
    description:
      "Deep dive into types, async patterns, and browser APIs with guided topics.",
    enrollment: "3,200+",
    rating: 4.8,
    duration: "18 hrs",
    imageTone: "from-sky-100 via-blue-50 to-indigo-100",
  },
  {
    id: "lc-2",
    slug: "react-patterns",
    category: "Development",
    categoryTone: "violet",
    level: "ADVANCE",
    title: "React Patterns & Performance",
    description:
      "Composition, hooks, and production-ready UI architecture for scale.",
    enrollment: "2,450+",
    rating: 4.7,
    duration: "16 hrs",
    imageTone: "from-violet-100 via-purple-50 to-fuchsia-100",
  },
  {
    id: "lc-3",
    slug: "dsa-essentials",
    category: "Algorithms",
    categoryTone: "rose",
    level: "ADVANCE",
    title: "DSA Essentials for Interviews",
    description:
      "Arrays, trees, and graphs with pattern-based problem solving drills.",
    enrollment: "4,100+",
    rating: 4.9,
    duration: "22 hrs",
    imageTone: "from-rose-100 via-orange-50 to-amber-100",
  },
];

export const landingCategoryCards: LandingCategoryCard[] = [
  {
    id: "lcat-1",
    slug: "development",
    title: "Design & Development",
    courseCount: "120+ subjects",
    icon: "design",
    tone: "sky",
  },
  {
    id: "lcat-2",
    slug: "data-structures",
    title: "Data & Problem Solving",
    courseCount: "85+ subjects",
    icon: "data",
    tone: "violet",
  },
  {
    id: "lcat-3",
    slug: "career",
    title: "Career & Interviews",
    courseCount: "60+ subjects",
    icon: "marketing",
    tone: "rose",
  },
];