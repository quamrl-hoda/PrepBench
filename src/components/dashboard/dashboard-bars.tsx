export function DashboardBars({
  label,
  items,
}: {
  label: string;
  items: Array<{ name: string; value: number; max?: number; display?: string }>;
}) {
  const peak = Math.max(1, ...items.map((item) => item.max ?? item.value));
  const summary =
    items.length === 0
      ? "No values yet."
      : items.map((item) => `${item.name} ${item.display ?? item.value}`).join(", ");
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {label}: {summary}
      </p>
    );
  }
  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-medium">
        {label}
        <span className="sr-only">. {summary}</span>
      </figcaption>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.name}
            className="grid grid-cols-[7rem_1fr_auto] items-center gap-2 text-sm"
          >
            <span className="truncate">{item.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${Math.round((item.value / peak) * 100)}%` }}
              />
            </span>
            <span className="text-right text-muted-foreground">{item.display ?? item.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
