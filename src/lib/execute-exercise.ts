import { getJudge0Config } from "@/config/env";
import { executableLanguage } from "@/data/practice/languages";
import { executeSource } from "@/lib/judge0";
import { reportForTests } from "@/services/practice-query";
import type { ExerciseRecord, ExerciseRunReport, TestCaseRecord } from "@/types/practice";

export async function runExercise(input: {
  exercise: ExerciseRecord;
  cases: TestCaseRecord[];
  language: string;
  source: string;
  stdin?: string;
  samplesOnly: boolean;
}): Promise<ExerciseRunReport> {
  const language = executableLanguage(input.language);
  if (!language) {
    return {
      verdict: "execution_failed",
      tests: [],
      passed: 0,
      total: 0,
      message: "This language is not executable in the configured sandbox.",
    };
  }
  if (!getJudge0Config()) {
    return {
      verdict: "execution_failed",
      tests: [],
      passed: 0,
      total: 0,
      message: "Code execution is not configured. Set JUDGE0_API_URL on the server to enable Run and Submit.",
    };
  }

  if (input.stdin != null && input.samplesOnly) {
    const run = await executeSource({
      languageId: input.language,
      source: input.source,
      stdin: input.stdin,
      timeLimitMs: input.exercise.timeLimitMs,
      memoryLimitKb: input.exercise.memoryLimitKb,
    });
    return {
      verdict: run.verdict === "accepted" ? "accepted" : run.verdict,
      tests: [
        {
          order: 0,
          hidden: false,
          verdict: run.verdict === "accepted" ? "accepted" : run.verdict,
          input: input.stdin,
          actualOutput: run.stdout,
          stderr: run.stderr || run.compileOutput,
          timeMs: run.timeMs,
          memoryKb: run.memoryKb,
          message: run.message,
        },
      ],
      passed: run.verdict === "accepted" ? 1 : 0,
      total: 1,
      message: "Custom input is not graded.",
    };
  }

  const cases = input.cases.filter((item) => (input.samplesOnly ? !item.isHidden : true));
  const runs = [];
  for (const testCase of cases) {
    const run = await executeSource({
      languageId: input.language,
      source: input.source,
      stdin: testCase.input,
      timeLimitMs: input.exercise.timeLimitMs,
      memoryLimitKb: input.exercise.memoryLimitKb,
    });
    runs.push(run);
    if (run.verdict === "compilation_error" || run.verdict === "execution_failed") break;
  }
  while (runs.length < cases.length) {
    runs.push({
      verdict: "execution_failed" as const,
      stdout: "",
      stderr: "",
      compileOutput: "",
      message: "Not run.",
    });
  }
  const report = reportForTests(cases, runs);
  return report;
}
