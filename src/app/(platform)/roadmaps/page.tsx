import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { careerRoadmaps } from "@/data/mock/roadmaps";

export const metadata = { title: "Career roadmaps" };

export default function RoadmapsPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Pathways"
        title="Career roadmaps"
        description="Step-by-step skill plans with estimated timelines—UI only in Phase 2."
      />
      <Container className="space-y-10 py-10">
        {careerRoadmaps.map((roadmap) => (
          <section
            key={roadmap.id}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <h2 className="font-heading text-xl font-semibold">{roadmap.title}</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">{roadmap.description}</p>
            <ol className="mt-6 space-y-4 border-l border-primary/30 pl-6">
              {roadmap.steps.map((step, i) => (
                <li key={step.id} className="relative">
                  <span className="absolute -left-[1.65rem] flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="font-medium">{step.title}</p>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                  <p className="text-xs text-muted-foreground">
                    ~{step.durationWeeks} weeks
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </Container>
    </main>
  );
}