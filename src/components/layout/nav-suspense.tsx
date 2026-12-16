import { Suspense } from "react";

import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";

function NavFallback({ className }: { className?: string }) {
  return (
    <div
      className={className}
      aria-hidden
    >
      <div className="h-9 w-full max-w-md animate-pulse rounded-lg bg-muted" />
    </div>
  );
}

export function MainNavSuspense() {
  return (
    <Suspense fallback={<NavFallback className="hidden lg:block lg:w-96" />}>
      <MainNav />
    </Suspense>
  );
}

export function MobileNavSuspense() {
  return (
    <Suspense fallback={<NavFallback className="lg:hidden" />}>
      <MobileNav />
    </Suspense>
  );
}