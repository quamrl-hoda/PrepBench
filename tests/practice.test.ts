import assert from "node:assert/strict";
import test from "node:test";

import { getCurriculumSnapshot } from "../src/data/curriculum";
import { getPracticeSnapshot } from "../src/data/practice";
import { executableLanguage } from "../src/data/practice/languages";
import { answerIsCorrect } from "../src/lib/grade-answer";
import { outputsMatch } from "../src/lib/output-compare";
import { assertRunnableSource } from "../src/lib/judge0";
import {
  gradeAnswers,
  listPublicExercises,
  reportForTests,
  selectQuestions,
  toPublicExercise,
  toPublicQuestion,
} from "../src/services/practice-query";

const snapshot = getPracticeSnapshot();
const curriculum = getCurriculumSnapshot();

test("practice snapshot links every item to a real topic", () => {
  assert.ok(snapshot.exercises.length >= 8);
  assert.ok(snapshot.questions.length >= 24);
  assert.equal(new Set(snapshot.questions.map((item) => item.slug)).size, snapshot.questions.length);
  const difficulties = new Set(snapshot.questions.map((item) => item.difficulty));
  for (const difficulty of ["beginner", "easy", "medium", "hard", "advanced"]) {
    assert.ok(difficulties.has(difficulty as "easy"));
  }
});

test("public exercises hide hidden tests", () => {
  const exercise = toPublicExercise(snapshot, curriculum, "python-sum-of-two");
  assert.ok(exercise);
  const serialized = JSON.stringify(exercise);
  assert.equal(serialized.includes("30"), false);
  assert.equal(exercise?.sampleTests.every((item) => item.expectedOutput.length > 0), true);
  assert.equal(exercise?.sampleTests.some((item) => item.input.includes("10 20")), false);
});

test("public questions omit answer keys and explanations", () => {
  const question = toPublicQuestion(snapshot, curriculum, "py-falsy-values");
  assert.ok(question);
  const serialized = JSON.stringify(question);
  assert.equal("answerKey" in (question as object), false);
  assert.equal(serialized.includes("Empty containers"), false);
  assert.equal(question?.options.length, 4);
});

test("output comparison ignores trailing whitespace and a final newline", () => {
  assert.equal(outputsMatch("5\n", "5"), true);
  assert.equal(outputsMatch("5 \n", "5"), true);
  assert.equal(outputsMatch("5\r\n", "5\n"), true);
  assert.equal(outputsMatch("5\n6", "5\n7"), false);
  assert.equal(outputsMatch(" 5", "5"), false);
});

test("grading matches the documented rules", () => {
  const multiple = snapshot.questions.find((item) => item.slug === "py-falsy-values");
  const blank = snapshot.questions.find((item) => item.slug === "sql-having-blank");
  const single = snapshot.questions.find((item) => item.slug === "py-input-returns-text");
  assert.ok(multiple && blank && single);
  assert.equal(answerIsCorrect(multiple, ["zero", "empty-list", "empty-string"]), true);
  assert.equal(answerIsCorrect(multiple, ["zero", "empty-list", "empty-string", "text-zero"]), false);
  assert.equal(answerIsCorrect(blank, " having "), true);
  assert.equal(answerIsCorrect(single, "str"), true);
  assert.equal(answerIsCorrect(single, "int"), false);
  const graded = gradeAnswers(snapshot, curriculum, [{ slug: "py-input-returns-text", response: "int" }]);
  assert.equal(graded.correctCount, 0);
  assert.equal(graded.results[0]?.explanation.includes("input()"), true);
});

test("filters and the daily set are stable", () => {
  const python = listPublicExercises(snapshot, curriculum, { subject: "python", difficulty: "easy" });
  assert.ok(python.every((item) => item.subjectSlug === "python" && item.difficulty === "easy"));
  const first = selectQuestions(snapshot, curriculum, { mode: "daily", count: 3, date: "2026-12-16" }).map((item) => item.slug);
  const second = selectQuestions(snapshot, curriculum, { mode: "daily", count: 3, date: "2026-12-16" }).map((item) => item.slug);
  assert.deepEqual(first, second);
  assert.equal(first.length, 3);
  const interview = selectQuestions(snapshot, curriculum, { mode: "interview" });
  assert.ok(interview.length > 0);
});

test("a sandbox pass still needs the local output check", () => {
  const report = reportForTests(
    [{ order: 1, input: "2 3\n", expectedOutput: "5\n", isHidden: true }],
    [
      {
        verdict: "accepted",
        stdout: "4\n",
        stderr: "",
        compileOutput: "",
        message: "Accepted",
      },
    ],
  );
  assert.equal(report.verdict, "wrong_answer");
  assert.equal(report.tests[0]?.input, undefined);
  assert.equal(report.tests[0]?.expectedOutput, undefined);
});

test("only configured languages can be submitted", () => {
  assert.equal(executableLanguage("sql"), null);
  assert.equal(executableLanguage("python")?.judge0Id, 71);
  const rejected = assertRunnableSource("sql", "select 1");
  assert.equal("error" in rejected, true);
  const huge = assertRunnableSource("python", "a".repeat(64001));
  assert.equal("error" in huge, true);
});
