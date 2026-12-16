export function PerformanceChart({
  rows,
}: {
  rows: Array<{ label: string; correct: number; total: number }>;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Topic scores appear after you submit an assessment.</p>;
  }
  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const percent = row.total === 0 ? 0 : Math.round((row.correct / row.total) * 100);
        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{row.label}</span>
              <span className="text-muted-foreground">
                {row.correct}/{row.total} · {percent}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
