import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";
import { footerColumns } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <Container className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-heading text-lg font-bold text-primary">
              {siteConfig.name}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{siteConfig.tagline}</p>
          </div>
          {footerColumns.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold">{col.title}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Separator className="my-8" />
        <p className="text-center text-xs text-muted-foreground">
          © {siteConfig.name}. Phase 2 UI — mock data only, no live auth or database.
        </p>
      </Container>
    </footer>
  );
}