import Link from "next/link";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function InterviewCategoryCard({
  name,
  description,
  href,
  count,
}: {
  name: string;
  description: string;
  href: string;
  count?: number;
}) {
  return (
    <Link href={href} className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <Card className="h-full shadow-sm transition-colors hover:bg-muted/40">
        <CardHeader>
          <CardTitle className="text-lg">{name}</CardTitle>
          <CardDescription>{description}</CardDescription>
          {typeof count === "number" ? (
            <p className="text-sm text-muted-foreground">{count} published questions</p>
          ) : null}
        </CardHeader>
      </Card>
    </Link>
  );
}
