import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type LearningBenefitCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
};

export function LearningBenefitCard({
  icon: Icon,
  title,
  description,
  className,
}: LearningBenefitCardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/80 bg-card p-8 shadow-md shadow-black/5",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#315DA8]/10 text-[#315DA8]">
        <Icon className="size-6" strokeWidth={1.5} aria-hidden />
      </span>
      <h3 className="mt-5 font-heading text-xl font-bold text-foreground">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
    </div>
  );
}