import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { categories } from "@/data/mock/categories";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Organize"
        title="Browse by category"
        description="Find subjects grouped by skill area—from development to interview readiness."
      />
      <Container className="py-10">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}