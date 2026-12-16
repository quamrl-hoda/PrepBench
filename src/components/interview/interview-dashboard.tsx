"use client";

import Link from "next/link";

import { InterviewCategoryCard } from "@/components/interview/interview-category-card";
import { RolePreparationCard } from "@/components/interview/role-preparation-card";
import { LinkButton } from "@/components/shared/link-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInterviewStore } from "@/hooks/use-interview-store";

type CatalogItem = { slug: string; title: string; subjectSlug: string; subjectTitle: string };

export function InterviewDashboard({
  categories,
  roles,
  total,
  catalog,
}: {
  categories: Array<{ name: string; slug: string; description: string; href: string }>;
  roles: Array<{ name: string; slug: string; description: string; requiredSkills: string[] }>;
  total: number;
  catalog: CatalogItem[];
}) {
  const store = useInterviewStore();
  const bySlug = new Map(catalog.map((item) => [item.slug, item]));
  const prepared = store.completed.filter((slug) => bySlug.has(slug)).length;
  const recent = store.recent.map((slug) => bySlug.get(slug)).filter((item): item is CatalogItem => Boolean(item));
  const bookmarks = store.bookmarks.map((slug) => bySlug.get(slug)).filter((item): item is CatalogItem => Boolean(item));
  const continueSlug = recent[0]?.slug;
  const counts: Record<string, number | undefined> = {
    technical: catalog.filter((item) => item.subjectSlug !== "hr").length,
    hr: catalog.filter((item) => item.subjectSlug === "hr").length,
    dsa: catalog.filter((item) => item.subjectSlug === "dsa").length,
  };

  return (
    <div className="space-y-10">
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-xl font-semibold">Your preparation on this browser</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {prepared} of {total} published questions marked prepared. This count is stored on this device and does not sync.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {continueSlug ? (
            <LinkButton href={`/interview/question/${continueSlug}`}>Continue preparation</LinkButton>
          ) : (
            <LinkButton href="/interview/technical">Start with technical questions</LinkButton>
          )}
          <LinkButton href="/interview/mock" variant="outline">Start a mock interview</LinkButton>
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              if (window.confirm("Clear interview progress stored on this browser?")) store.clearInterviewData();
            }}
          >
            Clear interview data
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <InterviewCategoryCard
            key={category.slug}
            name={category.name}
            description={category.description}
            href={category.href}
            count={counts[category.slug]}
          />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recently practised</CardTitle></CardHeader>
          <CardContent>
            {recent.length === 0 ? <p className="text-sm text-muted-foreground">Nothing yet. Open a question and mark it prepared.</p> : (
              <ul className="space-y-2 text-sm">
                {recent.map((item) => (
                  <li key={item.slug}><Link className="text-primary underline-offset-4 hover:underline" href={`/interview/question/${item.slug}`}>{item.title}</Link></li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Bookmarked</CardTitle></CardHeader>
          <CardContent>
            {bookmarks.length === 0 ? <p className="text-sm text-muted-foreground">No bookmarks on this browser.</p> : (
              <ul className="space-y-2 text-sm">
                {bookmarks.map((item) => (
                  <li key={item.slug}><Link className="text-primary underline-offset-4 hover:underline" href={`/interview/question/${item.slug}`}>{item.title}</Link></li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">Roles</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <RolePreparationCard key={role.slug} slug={role.slug} name={role.name} description={role.description} skillCount={role.requiredSkills.length} />
          ))}
        </div>
      </section>
    </div>
  );
}
