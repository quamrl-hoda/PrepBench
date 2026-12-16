import Link from "next/link";

import { MainNavSuspense, MobileNavSuspense } from "@/components/layout/nav-suspense";
import { UserMenu } from "@/components/layout/user-menu";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-6">
          <Logo />
          <MainNavSuspense />
        </div>
        <div className="flex items-center gap-2">
          <p className="hidden text-xs text-muted-foreground xl:block">
            {siteConfig.tagline}
          </p>
          <div className="hidden lg:flex lg:items-center lg:gap-2">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex h-7 items-center rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
            >
              Dashboard
            </Link>
            <UserMenu />
          </div>
          <MobileNavSuspense />
        </div>
      </Container>
    </header>
  );
}