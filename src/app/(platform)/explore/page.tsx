import { Suspense } from "react";

import { SubjectCard } from "@/components/shared/subject-card";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { readCategories, readSubjects } from "@/services/curriculum";
import { subjectListQuerySchema } from "@/validations/curriculum";

export const metadata = { title: "Explore subjects" };

type Search = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function ExploreFallback() {
  return (
    <Container className="py-10">
      <p className="text-sm text-muted-foreground">Loading subjects…</p>
    </Container>
  );
}

async function ExploreResults({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const parsed = subjectListQuerySchema.safeParse({
    q: first(params.q),
    category: first(params.category),
    difficulty: first(params.difficulty),
    sort: first(params.sort),
    page: first(params.page),
    limit: first(params.limit) ?? "12",
  });
  const query = parsed.success
    ? parsed.data
    : {
        q: undefined,
        category: undefined,
        difficulty: undefined,
        sort: "order" as const,
        page: 1,
        limit: 12,
      };
  const [subjects, categories] = await Promise.all([readSubjects(query), readCategories()]);
  const pageQuery = new URLSearchParams();
  if (query.q) pageQuery.set("q", query.q);
  if (query.category) pageQuery.set("category", query.category);
  if (query.difficulty) pageQuery.set("difficulty", query.difficulty);
  if (query.sort !== "order") pageQuery.set("sort", query.sort);

  const hrefFor = (page: number) => {
    const next = new URLSearchParams(pageQuery);
    next.set("page", String(page));
    return `/explore?${next.toString()}`;
  };

  return (
    <Container className="space-y-8 py-10">
      {subjects.source === "bundled" ? (
        <p className="text-sm text-muted-foreground">
          Showing the bundled catalog. Set MONGODB_URI and run the seed scripts to serve these
          records from MongoDB.
        </p>
      ) : null}
      <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Search</span>
          <input
            name="q"
            defaultValue={query.q ?? ""}
            placeholder="Subject or keyword"
            className="h-9 w-full rounded-lg border border-border bg-background px-3"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Category</span>
          <select
            name="category"
            defaultValue={query.category ?? ""}
            className="h-9 w-full rounded-lg border border-border bg-background px-3"
          >
            <option value="">All categories</option>
            {categories.data.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Difficulty</span>
          <select
            name="difficulty"
            defaultValue={query.difficulty ?? ""}
            className="h-9 w-full rounded-lg border border-border bg-background px-3"
          >
            <option value="">Any difficulty</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Sort</span>
          <select
            name="sort"
            defaultValue={query.sort}
            className="h-9 w-full rounded-lg border border-border bg-background px-3"
          >
            <option value="order">Catalog order</option>
            <option value="title">Name</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Apply
          </button>
        </div>
      </form>

      {subjects.data.length === 0 ? (
        <EmptyState
          title="No subjects match"
          description="Try another keyword, category, or difficulty. Published catalog entries are listed here."
        />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {subjects.data.map((subject) => (
            <li key={subject.slug}>
              <SubjectCard subject={subject} />
            </li>
          ))}
        </ul>
      )}

      {subjects.meta.totalPages > 1 ? (
        <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
          <a
            href={query.page > 1 ? hrefFor(query.page - 1) : undefined}
            aria-disabled={query.page <= 1}
            className={query.page <= 1 ? "pointer-events-none text-muted-foreground" : "text-primary"}
          >
            Previous
          </a>
          <p className="text-muted-foreground">
            Page {query.page} of {subjects.meta.totalPages}
          </p>
          <a
            href={query.page < subjects.meta.totalPages ? hrefFor(query.page + 1) : undefined}
            aria-disabled={query.page >= subjects.meta.totalPages}
            className={
              query.page >= subjects.meta.totalPages
                ? "pointer-events-none text-muted-foreground"
                : "text-primary"
            }
          >
            Next
          </a>
        </nav>
      ) : null}
    </Container>
  );
}

export default function ExplorePage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Catalog"
        title="Explore subjects"
        description="Search the technology catalog. Python, Java, SQL, and Data Structures and Algorithms include a full syllabus. Other entries are subject records you can expand later."
      />
      <Suspense fallback={<ExploreFallback />}>
        <ExploreResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
