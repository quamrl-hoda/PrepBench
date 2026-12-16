import {
  Binary,
  Brain,
  Briefcase,
  Cloud,
  Code,
  Code2,
  Cpu,
  Database,
  LineChart,
  Monitor,
  Network,
  Server,
  Smartphone,
} from "lucide-react";
import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Category } from "@/types/content";
import { cn } from "@/lib/utils";

const iconMap = {
  code: Code,
  binary: Binary,
  network: Network,
  briefcase: Briefcase,
  Code2,
  Monitor,
  Server,
  Database,
  Brain,
  LineChart,
  Cloud,
  Cpu,
  Smartphone,
} as const;

type CategoryCardProps = {
  category: Category;
  className?: string;
};

export function CategoryCard({ category, className }: CategoryCardProps) {
  const Icon = iconMap[category.icon as keyof typeof iconMap] ?? Code;

  return (
    <Link href={`/explore?category=${category.slug}`}>
      <Card
        className={cn(
          "h-full transition-shadow hover:border-primary/30 hover:shadow-md",
          className,
        )}
      >
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden />
          </div>
          <CardTitle>{category.name}</CardTitle>
          <CardDescription>{category.description}</CardDescription>
          <p className="text-sm text-muted-foreground">
            {category.subjectCount} subjects
          </p>
          <p className="text-sm font-medium text-primary">Explore</p>
        </CardHeader>
      </Card>
    </Link>
  );
}