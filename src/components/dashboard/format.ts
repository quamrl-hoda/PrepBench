export function showPercent(value: number | null): string {
  return value == null ? "—" : `${value}%`;
}

export function showCount(value: number): string {
  return String(value);
}
