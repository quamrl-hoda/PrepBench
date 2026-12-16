import { getInterviewLlmConfig } from "@/config/env";

export type InterviewEvaluation = {
  technicalAccuracy: number;
  relevance: number;
  clarity: number;
  communication: number;
  structure: number;
  problemSolving: number;
  missingConcepts: string[];
  improvements: string[];
  strongerExample: string;
  revisionTopics: string[];
  source: "model";
};

function clamp(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(5, Math.round(number)));
}

function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === "string").map((item) => item.slice(0, 400)).slice(0, 6);
}

export function parseEvaluation(payload: unknown): InterviewEvaluation | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const scoreNames = ["technicalAccuracy", "relevance", "clarity", "communication", "structure", "problemSolving"] as const;
  if (!scoreNames.every((name) => typeof record[name] === "number")) return null;
  if (typeof record.strongerExample !== "string" || record.strongerExample.trim().length === 0) return null;
  return {
    technicalAccuracy: clamp(record.technicalAccuracy),
    relevance: clamp(record.relevance),
    clarity: clamp(record.clarity),
    communication: clamp(record.communication),
    structure: clamp(record.structure),
    problemSolving: clamp(record.problemSolving),
    missingConcepts: asList(record.missingConcepts),
    improvements: asList(record.improvements),
    strongerExample: record.strongerExample.slice(0, 2000),
    revisionTopics: asList(record.revisionTopics),
    source: "model",
  };
}

export async function evaluateAnswer(input: {
  question: string;
  referenceAnswer: string;
  submittedAnswer: string;
}): Promise<{ ok: true; evaluation: InterviewEvaluation } | { ok: false; message: string }> {
  const config = getInterviewLlmConfig();
  if (!config) {
    return {
      ok: false,
      message: "Interview evaluation is not configured. Set INTERVIEW_LLM_API_URL and INTERVIEW_LLM_API_KEY on the server.",
    };
  }
  const body = {
    model: config.model,
    temperature: 0.2,
    max_tokens: 700,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You score one interview answer. Return JSON with numeric scores from 0 to 5: technicalAccuracy, relevance, clarity, communication, structure, problemSolving. Also return missingConcepts, improvements, and revisionTopics as string arrays, and strongerExample as a string. Score only the candidate answer. Do not invent experience the candidate did not write. If the answer is empty or off topic, score those dimensions 0 and say so.",
      },
      {
        role: "user",
        content: `Question:\n${input.question.slice(0, 2000)}\n\nReference notes for the grader, not a script the candidate must match:\n${input.referenceAnswer.slice(0, 3000)}\n\nCandidate answer:\n${input.submittedAnswer.slice(0, 4000)}`,
      },
    ],
  };
  try {
    const response = await fetch(`${config.url}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) return { ok: false, message: `The model returned ${response.status}.` };
    const json = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = json.choices?.[0]?.message?.content;
    if (!text) return { ok: false, message: "The model returned an empty review." };
    const evaluation = parseEvaluation(JSON.parse(text) as unknown);
    if (!evaluation) return { ok: false, message: "The model returned a review that could not be read." };
    return { ok: true, evaluation };
  } catch {
    return { ok: false, message: "The model could not be reached." };
  }
}
