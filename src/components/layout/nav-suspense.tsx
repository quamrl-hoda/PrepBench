import { Suspense } from "react";

import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";

function NavFallback({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <div className="h-9 w-full max-w-md animate-pulse rounded-lg bg-muted" />
    </div>
  );
}

export function MainNavSuspense({ className }: { className?: string }) {
  return (
    <Suspense fallback={<NavFallback className={className} />}>
      <MainNav className={className} />
    </Suspense>
  );
}

export function MobileNavSuspense() {
  return (
    <Suspense fallback={<div className="size-8 lg:hidden" aria-hidden />}>
      <MobileNav />
    </Suspense>
  );
}