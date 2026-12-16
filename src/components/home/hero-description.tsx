import { ArrowRight } from "lucide-react";

import { LinkButton } from "@/components/shared/link-button";

export function HeroDescription() {
  return (
    <div className="flex flex-col gap-6 lg:max-w-md lg:pt-4">
      <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
        Master programming, explore modern technologies, and build job-ready skills
        with PrepBench. Learn through structured lessons, hands-on coding practice, and
        interview preparation — all in one place.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <LinkButton href="/explore" size="lg" className="rounded-full px-8 shadow-md">
          Start Learning
        </LinkButton>
        <LinkButton
          href="/explore"
          variant="ghost"
          className="gap-1 text-[#315DA8] hover:text-[#315DA8]/90"
        >
          Browse Subjects
          <ArrowRight className="size-4" />
        </LinkButton>
      </div>
    </div>
  );
}