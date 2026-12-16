import { cn } from "@/lib/utils";

type TechnologyHighlightCardProps = {
  className?: string;
};

export function TechnologyHighlightCard({ className }: TechnologyHighlightCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col justify-center rounded-3xl bg-[#315DA8]/10 p-8 shadow-sm",
        className,
      )}
    >
      <p className="font-heading text-5xl font-bold text-[#315DA8] sm:text-6xl">50+</p>
      <p className="mt-2 text-lg font-semibold text-foreground">Technologies</p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Explore programming languages, frameworks, libraries, and development tools.
        Planned catalog — curricula expand over time.
      </p>
    </div>
  );
}