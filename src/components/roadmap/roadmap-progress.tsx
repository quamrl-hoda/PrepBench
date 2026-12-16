export function RoadmapProgress({
  percent,
  done,
  total,
  currentTitle,
}: {
  percent: number;
  done: number;
  total: number;
  currentTitle: string;
}) {
  return (
    <section className="rounded-xl border border-border p-4 text-sm">
      <h2 className="font-heading text-lg font-semibold">Progress on this browser</h2>
      <p className="mt-2">
        {done} of {total} checklist items and projects marked. {percent}%.
      </p>
      <p className="mt-1">Current stage: {currentTitle || "Not started"}.</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Stored on this device only. It does not sync to another browser or account.
      </p>
    </section>
  );
}
