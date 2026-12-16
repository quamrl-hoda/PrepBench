import { ArrowRight, Database, Layers, Server } from "lucide-react";

import { LinkButton } from "@/components/shared/link-button";
import { cn } from "@/lib/utils";

type FeaturedLearningCardProps = {
  className?: string;
};

const techIcons = [
  { Icon: Layers, label: "Frontend" },
  { Icon: Server, label: "Backend" },
  { Icon: Database, label: "Data" },
] as const;

export function FeaturedLearningCard({ className }: FeaturedLearningCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-3xl border border-border/80 bg-card p-8 shadow-md shadow-black/5",
        className,
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[#315DA8]">
        Featured Learning Path
      </p>
      <h2 className="mt-3 font-heading text-2xl font-bold text-foreground">
        Full Stack Development
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Learn frontend, backend, APIs, and databases.
      </p>
      <ul className="mt-6 flex gap-3">
        {techIcons.map(({ Icon, label }) => (
          <li key={label}>
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#315DA8]/10 text-[#315DA8]">
              <Icon className="size-5" aria-hidden />
              <span className="sr-only">{label}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <LinkButton
          href="/explore"
          variant="outline"
          className="gap-1 rounded-full border-[#315DA8]/30 text-[#315DA8] hover:bg-[#315DA8]/5"
        >
          Explore Learning Path
          <ArrowRight className="size-4" />
        </LinkButton>
      </div>
    </div>
  );
}