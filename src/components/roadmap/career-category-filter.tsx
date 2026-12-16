import Link from "next/link";

export function CareerCategoryFilter({
  categories,
  current,
  hrefFor,
}: {
  categories: Array<{ slug: string; name: string }>;
  current?: string;
  hrefFor: (slug?: string) => string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={hrefFor(undefined)}
        className={
          !current
            ? "rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground"
            : "rounded-full border border-border px-3 py-1 text-sm"
        }
      >
        All categories
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={hrefFor(category.slug)}
          className={
            current === category.slug
              ? "rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground"
              : "rounded-full border border-border px-3 py-1 text-sm"
          }
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
