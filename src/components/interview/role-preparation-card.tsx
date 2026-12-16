import Link from "next/link";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RolePreparationCard({
  slug,
  name,
  description,
  skillCount,
}: {
  slug: string;
  name: string;
  description: string;
  skillCount: number;
}) {
  return (
    <Link href={`/interview/roles/${slug}`} className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <Card className="h-full shadow-sm transition-colors hover:bg-muted/40">
        <CardHeader>
          <CardTitle className="text-lg">{name}</CardTitle>
          <CardDescription>{description}</CardDescription>
          <p className="text-sm text-muted-foreground">{skillCount} listed skills</p>
        </CardHeader>
      </Card>
    </Link>
  );
}
