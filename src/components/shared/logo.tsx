import { GraduationCap } from "lucide-react";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showTagline?: boolean;
};

export function Logo({ className, showTagline = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 font-heading font-semibold tracking-tight text-foreground",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className="flex flex-col leading-tight">
        <span>{siteConfig.name}</span>
        {showTagline ? (
          <span className="text-xs font-normal text-muted-foreground">
            {siteConfig.tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}