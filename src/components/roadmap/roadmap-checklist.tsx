"use client";

export function RoadmapChecklist({
  items,
  done,
  onToggle,
}: {
  items: Array<{ id: string; label: string }>;
  done: string[];
  onToggle: (id: string) => void;
}) {
  const finished = new Set(done);
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={finished.has(item.id)}
              onChange={() => onToggle(item.id)}
            />
            <span>{item.label}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
