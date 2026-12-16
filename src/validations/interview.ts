import { z } from "zod";

export const interviewListQuerySchema = z.object({
  subject: z.string().trim().max(80).optional(),
  topic: z.string().trim().max(80).optional(),
  difficulty: z.enum(["beginner", "easy", "medium", "hard", "advanced"]).optional(),
  questionType: z.enum(["conceptual", "coding", "behavioral", "situational", "project", "scenario"]).optional(),
  q: z.string().trim().max(80).optional(),
  dsaArea: z.string().trim().max(40).optional(),
});

export const evaluateBodySchema = z.object({
  questionSlug: z.string().trim().min(1).max(80),
  answer: z.string().trim().min(1).max(4000),
});

export const mockQuerySchema = z.object({
  role: z.string().trim().max(80).optional(),
  kind: z.enum(["technical", "hr", "behavioral", "dsa", "mixed", "ai"]).default("mixed"),
  difficulty: z.enum(["beginner", "easy", "medium", "hard", "advanced"]).optional(),
  count: z.coerce.number().int().min(1).max(8).default(3),
});

export const resumeBodySchema = z.object({
  text: z.string().trim().min(40).max(12000),
});
