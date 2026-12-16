export function QuizNavigation({
  total,
  current,
  answered,
  review,
  onSelect,
}: {
  total: number;
  current: number;
  answered: boolean[];
  review: boolean[];
  onSelect: (index: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: total }, (_, index) => {
        const state = index === current ? "current" : review[index] ? "review" : answered[index] ? "answered" : "open";
        const className =
          state === "current"
            ? "bg-primary text-primary-foreground"
            : state === "review"
              ? "bg-amber-200 text-amber-950"
              : state === "answered"
                ? "bg-primary/15 text-primary"
                : "bg-muted text-foreground";
        return (
          <button
            key={index}
            type="button"
            className={`size-8 rounded-lg text-sm font-medium ${className}`}
            onClick={() => onSelect(index)}
            aria-label={`Question ${index + 1}`}
          >
            {index + 1}
          </button>
        );
      })}
    </div>
  );
}
