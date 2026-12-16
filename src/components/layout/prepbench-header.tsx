import Link from "next/link";

import { MainNavSuspense, MobileNavSuspense } from "@/components/layout/nav-suspense";
import { UserMenu } from "@/components/layout/user-menu";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function PrepBenchHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md print:hidden">
      <Container className="flex h-16 items-center gap-3 lg:gap-4">
        <Logo className="shrink-0" />

        <MainNavSuspense className="mx-auto hidden min-w-0 flex-1 lg:flex lg:justify-center" />

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="hidden h-8 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted sm:inline-flex"
          >
            Dashboard
          </Link>
          <UserMenu />
          <div className="lg:hidden">
            <MobileNavSuspense />
          </div>
        </div>
      </Container>
    </header>
  );
}
