/**
 * Output comparison policy:
 * - Convert CRLF and CR to LF.
 * - Trim trailing whitespace on each line.
 * - Remove trailing empty lines.
 * - Compare the remaining text exactly, including leading spaces and internal blank lines.
 * A missing final newline does not change the result.
 */
export function normalizeOutput(value: string): string {
  const unified = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = unified.split("\n").map((line) => line.replace(/[ \t]+$/g, ""));
  while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

export function outputsMatch(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}
