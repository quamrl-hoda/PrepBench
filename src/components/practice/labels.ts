import type { ExecutionVerdict } from "@/types/practice";

export const verdictLabels: Record<ExecutionVerdict, string> = {
  accepted: "Accepted",
  wrong_answer: "Wrong Answer",
  compilation_error: "Compilation Error",
  runtime_error: "Runtime Error",
  time_limit_exceeded: "Time Limit Exceeded",
  execution_failed: "Execution Failed",
  pending: "Pending",
};

export const difficultyClass: Record<string, string> = {
  beginner: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100",
  easy: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100",
  medium: "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100",
  hard: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100",
  advanced: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-100",
};

export function formatDifficulty(value: string): string {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}
