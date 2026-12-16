import { z } from "zod";

export const exerciseListQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  subject: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
});

export const questionListQuerySchema = z.object({
  subject: z.string().trim().max(80).optional(),
  module: z.string().trim().max(80).optional(),
  topic: z.string().trim().max(80).optional(),
  difficulty: z.enum(["beginner", "easy", "medium", "hard", "advanced"]).optional(),
  tag: z.string().trim().max(40).optional(),
  mode: z
    .enum(["topic", "module", "subject", "mixed", "interview", "placement", "competitive", "daily", "timed"])
    .optional(),
  count: z.coerce.number().int().min(1).max(50).optional(),
});

const responseSchema = z.union([z.string().max(500), z.array(z.string().max(80)).max(12)]);

export const gradeBodySchema = z.object({
  answers: z.array(z.object({ slug: z.string().trim().min(1).max(80), response: responseSchema })).min(1).max(50),
});

export const runBodySchema = z.object({
  language: z.string().trim().min(1).max(32),
  source: z.string().max(64000),
  stdin: z.string().max(20000).optional(),
});

export const quizSubmitSchema = z.object({
  answers: z.array(z.object({ slug: z.string().trim().min(1).max(80), response: responseSchema })).max(50),
  timeTakenSeconds: z.number().int().min(0).max(60 * 180).optional(),
});
