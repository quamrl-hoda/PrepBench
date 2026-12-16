import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RoadmapDetail } from "@/components/roadmap/roadmap-detail";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { getRoadmapSnapshot } from "@/data/roadmaps";
import { readRoadmap } from "@/services/roadmap";

type Props = { params: Promise<{ careerSlug: string }> };

export function generateStaticParams() {
  return getRoadmapSnapshot().catalog.map((item) => ({ careerSlug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { careerSlug } = await params;
  const card = getRoadmapSnapshot().catalog.find((item) => item.slug === careerSlug);
  return { title: card?.title ?? "Roadmap" };
}

async function RoadmapBody({ params }: Props) {
  const { careerSlug } = await params;
  const { roadmap, card } = await readRoadmap(careerSlug);
  if (!card) notFound();
  if (!roadmap) {
    return (
      <>
        <PageHeader
          eyebrow={card.category}
          title={card.title}
          description="A full seven-stage roadmap is not published for this career yet."
        />
        <Container className="space-y-4 py-8 text-sm">
          <p>
            PrepBench lists the career so the catalog is honest. There are no stages,
            projects, or resource links to show.
          </p>
          <p>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href="/roadmaps"
            >
              Back to published paths
            </Link>
          </p>
        </Container>
      </>
    );
  }
  return (
    <>
      <PageHeader
        eyebrow={roadmap.category}
        title={roadmap.title}
        description={roadmap.description}
      />
      <Container className="py-8">
        <RoadmapDetail roadmap={roadmap} />
      </Container>
    </>
  );
}

export default function CareerRoadmapPage(props: Props) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense
        fallback={
          <Container className="py-8 text-sm text-muted-foreground">
            Loading roadmap…
          </Container>
        }
      >
        <RoadmapBody {...props} />
      </Suspense>
    </main>
  );
}
