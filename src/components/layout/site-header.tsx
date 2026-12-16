import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <Container className="flex h-16 items-center justify-between">
        <Logo showTagline />
        <p className="hidden text-sm text-muted-foreground sm:block">
          Foundation preview — product features ship in Phase 2+
        </p>
      </Container>
    </header>
  );
}