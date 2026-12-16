export type PracticeLanguage = {
  id: string;
  label: string;
  monaco: string;
  /** Judge0 CE language id. Null means this build does not send the language to the sandbox. */
  judge0Id: number | null;
  executable: boolean;
  note?: string;
};

/**
 * Executable languages are the ones this app will submit to Judge0.
 * SQL stays in the editor only: Judge0's SQLite printer does not have a stable
 * scored output format in this integration, so Run does not pretend to grade it.
 */
export const practiceLanguages: PracticeLanguage[] = [
  { id: "python", label: "Python", monaco: "python", judge0Id: 71, executable: true },
  { id: "java", label: "Java", monaco: "java", judge0Id: 62, executable: true },
  { id: "c", label: "C", monaco: "c", judge0Id: 50, executable: true },
  { id: "cpp", label: "C++", monaco: "cpp", judge0Id: 54, executable: true },
  { id: "javascript", label: "JavaScript", monaco: "javascript", judge0Id: 63, executable: true },
  { id: "typescript", label: "TypeScript", monaco: "typescript", judge0Id: 74, executable: true },
  { id: "go", label: "Go", monaco: "go", judge0Id: 60, executable: true },
  { id: "rust", label: "Rust", monaco: "rust", judge0Id: 73, executable: true },
  { id: "php", label: "PHP", monaco: "php", judge0Id: 68, executable: true },
  {
    id: "sql",
    label: "SQL",
    monaco: "sql",
    judge0Id: null,
    executable: false,
    note: "SQL can be written in the editor. This sandbox is not configured to score SQL.",
  },
];

const byId = new Map(practiceLanguages.map((language) => [language.id, language]));

export function getPracticeLanguage(id: string): PracticeLanguage | undefined {
  return byId.get(id);
}

export function executableLanguage(id: string): PracticeLanguage | null {
  const language = byId.get(id);
  if (!language?.executable || language.judge0Id == null) return null;
  return language;
}
