import type {
  CodeExample,
  ContentLevel,
  LessonBody,
  LessonDepth,
  LessonMistake,
  LessonQuestion,
  LessonRevision,
  RealWorldExample,
  TheorySection,
} from "@/types/curriculum";

const levels = new Set<ContentLevel>(["beginner", "intermediate", "advanced"]);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  return value as Record<string, unknown>;
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function theorySections(value: unknown): TheorySection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRecord(item);
    if (!row || typeof row.heading !== "string" || typeof row.body !== "string") return [];
    const level = levels.has(row.level as ContentLevel) ? (row.level as ContentLevel) : undefined;
    return [{ heading: row.heading, body: row.body, ...(level ? { level } : {}) }];
  });
}

function codeExamples(value: unknown): CodeExample[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRecord(item);
    if (!row || typeof row.title !== "string" || typeof row.language !== "string") return [];
    if (typeof row.code !== "string" || typeof row.explanation !== "string") return [];
    const steps = strings(row.steps);
    const expectedOutput = typeof row.expectedOutput === "string" && row.expectedOutput.trim() ? row.expectedOutput : undefined;
    return [
      {
        title: row.title,
        language: row.language,
        code: row.code,
        explanation: row.explanation,
        ...(expectedOutput ? { expectedOutput } : {}),
        ...(steps.length > 0 ? { steps } : {}),
      },
    ];
  });
}

function titledBodies(value: unknown): RealWorldExample[] | LessonMistake[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRecord(item);
    if (!row || typeof row.title !== "string" || typeof row.body !== "string") return [];
    return [{ title: row.title, body: row.body }];
  });
}

function questions(value: unknown): LessonQuestion[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRecord(item);
    if (!row || typeof row.prompt !== "string" || typeof row.answer !== "string") return [];
    if (row.kind !== "conceptual" && row.kind !== "interview") return [];
    return [{ prompt: row.prompt, kind: row.kind, answer: row.answer }];
  });
}

function revision(value: unknown): LessonRevision | null {
  const row = asRecord(value);
  if (!row || typeof row.definition !== "string" || typeof row.summary !== "string") return null;
  const concepts = strings(row.concepts);
  const points = strings(row.points);
  if (concepts.length === 0 || points.length === 0) return null;
  const syntax = typeof row.syntax === "string" && row.syntax.trim() ? row.syntax : undefined;
  return {
    definition: row.definition,
    concepts,
    ...(syntax ? { syntax } : {}),
    summary: row.summary,
    points,
  };
}

export function normalizeLessonBody(value: unknown): LessonBody | null {
  const row = asRecord(value);
  if (!row || typeof row.introduction !== "string" || row.introduction.trim().length === 0) return null;
  const depth: LessonDepth = row.depth === "full" ? "full" : "concise";
  return {
    introduction: row.introduction,
    theorySections: theorySections(row.theorySections),
    codeExamples: codeExamples(row.codeExamples),
    realWorldExamples: titledBodies(row.realWorldExamples),
    commonMistakes: titledBodies(row.commonMistakes),
    bestPractices: strings(row.bestPractices),
    keyTakeaways: strings(row.keyTakeaways),
    revision: revision(row.revision),
    questions: questions(row.questions),
    depth,
  };
}
