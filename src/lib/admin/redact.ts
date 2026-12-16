const SECRET_KEY = /password|token|secret|api[_-]?key|cookie|authorization/i;

export function redactMetadata(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const clean: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SECRET_KEY.test(key)) continue;
    if (
      typeof entry === "string" ||
      typeof entry === "number" ||
      typeof entry === "boolean" ||
      entry == null
    ) {
      clean[key] = entry;
    }
  }
  return clean;
}
