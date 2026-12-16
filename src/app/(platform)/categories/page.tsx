import { Suspense } from "react";

import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readCategories } from "@/services/curriculum";

export const metadata = { title: "Courses" };

function CategoriesFallback() {
  return (
    <Container className="py-10">
      <p className="text-sm text-muted-foreground">Loading categories…</p>
    </Container>
  );
}

async function CategoryList() {
  const categories = await readCategories();

  return (
    <Container className="py-10">
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {categories.data.map((category) => (
          <li key={category.slug}>
            <CategoryCard
              category={{
                id: category.slug,
                slug: category.slug,
                name: category.name,
                description: category.description,
                icon: category.icon,
                subjectCount: category.subjectCount,
              }}
            />
          </li>
        ))}
      </ul>
    </Container>
  );
}

export default function CategoriesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Catalog"
        title="Courses"
        description="Nine technology areas. Choose one to see the subjects filed under it."
      />
      <Suspense fallback={<CategoriesFallback />}>
        <CategoryList />
      </Suspense>
    </main>
  );
}
