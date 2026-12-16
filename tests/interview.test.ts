import assert from "node:assert/strict";
import test from "node:test";

import { getCurriculumSnapshot } from "../src/data/curriculum";
import { getInterviewSnapshot } from "../src/data/interview";
import { getPracticeSnapshot } from "../src/data/practice";
import { parseEvaluation } from "../src/lib/interview-llm";
import { listInterviewQuestions, selectMockQuestions } from "../src/services/interview-query";

const snapshot = getInterviewSnapshot();
const curriculum = getCurriculumSnapshot();

test("interview bank is unique and linked", () => {
  assert.equal(new Set(snapshot.questions.map((item) => item.slug)).size, snapshot.questions.length);
  assert.ok(snapshot.questions.length >= 30);
  assert.equal(snapshot.roles.length, 12);
  for (const subject of ["python", "java", "sql", "dsa", "oop", "dbms", "operating-systems", "computer-networks", "machine-learning", "generative-ai", "react", "javascript"]) {
    assert.ok(snapshot.questions.some((item) => item.subjectSlug === subject), subject);
  }
  assert.ok(snapshot.questions.some((item) => item.subjectSlug === "hr" && (item.answerStructure ?? []).some((step) => step.toLowerCase().includes("situation"))));
  assert.equal(snapshot.questions.some((item) => /FAANG|95%|students placed/i.test(item.answer)), false);
});

test("filters and mock selection stay inside the published bank", () => {
  const python = listInterviewQuestions(snapshot, { subject: "python", difficulty: "easy" });
  assert.ok(python.every((item) => item.subjectSlug === "python" && item.difficulty === "easy"));
  const mock = selectMockQuestions(snapshot, { kind: "hr", count: 3 });
  assert.equal(mock.length, 3);
  assert.ok(mock.every((item) => item.subjectSlug === "hr"));
  const dsa = selectMockQuestions(snapshot, { kind: "dsa", count: 8 });
  assert.ok(dsa.every((item) => item.subjectSlug === "dsa"));
  assert.ok(dsa.length <= 8);
});

test("role pages only name real exercises", () => {
  const exercises = new Set(getPracticeSnapshot().exercises.map((item) => item.slug));
  for (const role of snapshot.roles) {
    for (const slug of role.exerciseSlugs) assert.ok(exercises.has(slug), slug);
    for (const slug of role.subjectSlugs) {
      assert.ok(curriculum.subjects.some((subject) => subject.slug === slug), slug);
    }
  }
});

test("model output is ignored unless it is a score object", () => {
  assert.equal(parseEvaluation({ technicalAccuracy: 4, strongerExample: "Say the shared list." }), null);
  const parsed = parseEvaluation({
    technicalAccuracy: 4,
    relevance: 3,
    clarity: 9,
    communication: 2,
    structure: 2,
    problemSolving: 1,
    missingConcepts: ["defaults"],
    improvements: ["Walk two calls."],
    strongerExample: "Create the list inside the function.",
    revisionTopics: ["functions"],
  });
  assert.equal(parsed?.clarity, 5);
  assert.equal(parsed?.source, "model");
  assert.equal(parseEvaluation("not json"), null);
});

test("llm config stays off without both credentials", async () => {
  const previousUrl = process.env.INTERVIEW_LLM_API_URL;
  const previousKey = process.env.INTERVIEW_LLM_API_KEY;
  delete process.env.INTERVIEW_LLM_API_URL;
  delete process.env.INTERVIEW_LLM_API_KEY;
  const { getInterviewLlmConfig } = await import("../src/config/env");
  assert.equal(getInterviewLlmConfig(), null);
  if (previousUrl === undefined) delete process.env.INTERVIEW_LLM_API_URL;
  else process.env.INTERVIEW_LLM_API_URL = previousUrl;
  if (previousKey === undefined) delete process.env.INTERVIEW_LLM_API_KEY;
  else process.env.INTERVIEW_LLM_API_KEY = previousKey;
});
