import { Container } from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <Container className="py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{siteConfig.name}</p>
            <p className="text-sm text-muted-foreground">{siteConfig.tagline}</p>
          </div>
          <p className="text-sm text-muted-foreground">
            © {siteConfig.name}. All rights reserved.
          </p>
        </div>
        <Separator className="my-6" />
        <p className="text-xs text-muted-foreground">
          Phase 1 project foundation — no study or practice features yet.
        </p>
      </Container>
    </footer>
  );
}