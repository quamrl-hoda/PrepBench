import type { InterviewPack } from "@/types/content";

export const interviewPacks: InterviewPack[] = [
  {
    id: "ip-faang",
    title: "Product company loop",
    companyStyle: "FAANG-style",
    topicCount: 24,
    difficulty: "advanced",
  },
  {
    id: "ip-startup",
    title: "Startup full-stack",
    companyStyle: "High-growth startup",
    topicCount: 18,
    difficulty: "intermediate",
  },
  {
    id: "ip-behavioral",
    title: "Behavioral (STAR)",
    companyStyle: "Universal",
    topicCount: 12,
    difficulty: "beginner",
  },
];