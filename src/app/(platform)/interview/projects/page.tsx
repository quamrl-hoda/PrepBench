import { ProjectInterviewPanel } from "@/components/interview/project-interview-panel";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Project interviews" };

export default function ProjectsPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Projects" title="Project interview preparation" description="Describe a project, then practise the prompts. The prompts are filled from what you type. They are not a model’s opinion of the project." />
      <Container className="py-8">
        <ProjectInterviewPanel />
      </Container>
    </main>
  );
}
