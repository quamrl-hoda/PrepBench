export function RoadmapTopicList({ topics }: { topics: string[] }) {
  if (topics.length === 0)
    return <p className="text-sm text-muted-foreground">No topics listed.</p>;
  return (
    <ul className="list-disc pl-5 text-sm">
      {topics.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
  );
}
