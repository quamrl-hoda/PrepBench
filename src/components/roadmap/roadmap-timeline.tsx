export function RoadmapTimeline({
  stages,
}: {
  stages: Array<{ slug: string; title: string; order: number }>;
}) {
  return (
    <ol className="space-y-3 border-l border-primary/40 pl-4">
      {stages.map((stage) => (
        <li key={stage.slug}>
          <a
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            href={`#${stage.slug}`}
          >
            {stage.order}. {stage.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
