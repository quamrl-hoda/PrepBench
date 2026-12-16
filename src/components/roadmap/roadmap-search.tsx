export function RoadmapSearch({
  q,
  action = "/roadmaps",
}: {
  q?: string;
  action?: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor="roadmap-q">
        Search career paths
      </label>
      <input
        id="roadmap-q"
        name="q"
        defaultValue={q}
        placeholder="Search by title or skill"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
      />
      <button
        type="submit"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Search
      </button>
    </form>
  );
}
