import Link from "next/link";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
};

/** Wordmark used in the global header — matches marketing landing. */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "shrink-0 font-heading text-xl font-bold tracking-tight text-[#315DA8] sm:text-2xl",
        className,
      )}
    >
      {siteConfig.name}
    </Link>
  );
}