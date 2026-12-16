import { z } from "zod";

export const publishStatusSchema = z.enum(["draft", "published"]);
export const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug.");

const lessonLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);

const lessonBodySchema = z.object({
  introduction: z.string().trim().min(1),
  theorySections: z
    .array(
      z.object({
        heading: z.string().trim().min(1),
        body: z.string().trim().min(1),
        level: lessonLevelSchema.optional(),
      }),
    )
    .min(1),
  codeExamples: z.array(
    z.object({
      title: z.string().trim().min(1),
      language: z.string().trim().min(1),
      code: z.string().min(1),
      explanation: z.string().trim().min(1),
      expectedOutput: z.string().trim().min(1).optional(),
      steps: z.array(z.string().trim().min(1)).optional(),
    }),
  ),
  realWorldExamples: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        body: z.string().trim().min(1),
      }),
    )
    .min(1),
  commonMistakes: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        body: z.string().trim().min(1),
      }),
    )
    .default([]),
  bestPractices: z.array(z.string().trim().min(1)).default([]),
  keyTakeaways: z.array(z.string().trim().min(1)).min(1),
  revision: z
    .object({
      definition: z.string().trim().min(1),
      concepts: z.array(z.string().trim().min(1)).min(1),
      syntax: z.string().trim().min(1).optional(),
      summary: z.string().trim().min(1),
      points: z.array(z.string().trim().min(1)).min(1),
    })
    .nullable()
    .default(null),
  questions: z
    .array(
      z.object({
        prompt: z.string().trim().min(1),
        kind: z.enum(["conceptual", "interview"]),
        answer: z.string().trim().min(1),
      }),
    )
    .default([]),
  depth: z.enum(["full", "concise"]).default("concise"),
});

export const categoryRecordSchema = z.object({
  name: z.string().trim().min(1),
  slug: slugSchema,
  description: z.string().trim().min(1),
  icon: z.string().trim().min(1),
  thumbnail: z.string(),
  order: z.number().int().positive(),
  status: publishStatusSchema,
});

export const subjectRecordSchema = z.object({
  title: z.string().trim().min(1),
  slug: slugSchema,
  description: z.string().trim().min(1),
  categorySlug: slugSchema,
  difficulty: difficultySchema,
  estimatedDuration: z.string().trim().min(1),
  prerequisites: z.array(z.string().trim().min(1)),
  skills: z.array(z.string().trim().min(1)).min(1),
  learningObjectives: z.array(z.string().trim().min(1)).min(1),
  thumbnail: z.string(),
  tags: z.array(z.string().trim().min(1)),
  status: publishStatusSchema,
  order: z.number().int().positive(),
});

export const moduleRecordSchema = z.object({
  subjectSlug: slugSchema,
  title: z.string().trim().min(1),
  slug: slugSchema,
  description: z.string().trim().min(1),
  learningObjectives: z.array(z.string().trim().min(1)).min(1),
  order: z.number().int().positive(),
  status: publishStatusSchema,
});

export const topicRecordSchema = z.object({
  subjectSlug: slugSchema,
  moduleSlug: slugSchema,
  title: z.string().trim().min(1),
  slug: slugSchema,
  description: z.string().trim().min(1),
  difficulty: difficultySchema,
  estimatedMinutes: z.number().int().positive(),
  learningObjectives: z.array(z.string().trim().min(1)).min(1),
  order: z.number().int().positive(),
  status: publishStatusSchema,
});

export const lessonRecordSchema = lessonBodySchema.extend({
  subjectSlug: slugSchema,
  topicSlug: slugSchema,
});

export const curriculumSnapshotSchema = z.object({
  categories: z.array(categoryRecordSchema).min(1),
  subjects: z.array(subjectRecordSchema).min(1),
  modules: z.array(moduleRecordSchema),
  topics: z.array(topicRecordSchema),
  lessons: z.array(lessonRecordSchema),
});

const optionalQueryText = z
  .string()
  .trim()
  .max(80)
  .optional()
  .transform((value) => (value ? value : undefined));

export const subjectListQuerySchema = z.object({
  q: optionalQueryText,
  category: optionalQueryText,
  difficulty: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : value),
    difficultySchema.optional(),
  ),
  sort: z.enum(["title", "order"]).default("order"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export const topicLookupQuerySchema = z.object({
  subject: optionalQueryText,
});

export function parseSearchParams(
  params: URLSearchParams,
): Record<string, string | undefined> {
  return {
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    difficulty: params.get("difficulty") ?? undefined,
    sort: params.get("sort") ?? undefined,
    page: params.get("page") ?? undefined,
    limit: params.get("limit") ?? undefined,
    subject: params.get("subject") ?? undefined,
  };
}
