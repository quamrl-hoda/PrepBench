import type { GradeResult, QuestionRecord } from "@/types/practice";

export type SubmittedAnswer = {
  slug: string;
  response: string | string[];
};

function normalizeFill(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function asList(response: string | string[]): string[] {
  if (Array.isArray(response)) return response.map((item) => item.trim()).filter(Boolean);
  const text = response.trim();
  return text ? [text] : [];
}

export function answerIsCorrect(question: QuestionRecord, response: string | string[]): boolean {
  const given = asList(response);
  if (question.questionType === "fill_blank") {
    const text = normalizeFill(given.join(" "));
    return question.answerKey.some((key) => normalizeFill(key) === text);
  }
  if (question.questionType === "multiple") {
    const expected = [...question.answerKey].sort();
    const actual = [...given].sort();
    return expected.length === actual.length && expected.every((item, index) => item === actual[index]);
  }
  return given.length === 1 && given[0] === question.answerKey[0];
}

export function gradeQuestion(
  question: QuestionRecord,
  response: string | string[],
  titles: { subjectTitle: string; topicTitle: string },
): GradeResult {
  const correct = answerIsCorrect(question, response);
  return {
    slug: question.slug,
    correct,
    marksAwarded: correct ? question.marks : 0,
    maxMarks: question.marks,
    correctOptionIds: question.answerKey,
    explanation: question.explanation,
    distractorNotes: question.distractorNotes,
    subjectSlug: question.subjectSlug,
    subjectTitle: titles.subjectTitle,
    topicSlug: question.topicSlug,
    topicTitle: titles.topicTitle,
    difficulty: question.difficulty,
  };
}

export function scoreGrade(results: GradeResult[]) {
  const correctCount = results.filter((item) => item.correct).length;
  const incorrectCount = results.length - correctCount;
  const score = results.reduce((total, item) => total + item.marksAwarded, 0);
  const totalMarks = results.reduce((total, item) => total + item.maxMarks, 0);
  const accuracy = results.length === 0 ? 0 : Math.round((correctCount / results.length) * 100);
  return { correctCount, incorrectCount, score, totalMarks, accuracy };
}
