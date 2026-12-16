import { Suspense } from "react";

import { MockInterviewSetup } from "@/components/interview/mock-interview-setup";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readInterviewHome } from "@/services/interview";

export const metadata = { title: "Mock interview" };

async function MockBody() {
  const home = await readInterviewHome();
  return (
    <Container className="py-8">
      <MockInterviewSetup roles={home.roles.map((role) => ({ slug: role.slug, name: role.name }))} />
    </Container>
  );
}

export default function MockPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Mock" title="Mock interview" description="Pick a role, a type, and a length. Questions come from the published bank. The session is stored on this browser." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading setup…</Container>}>
        <MockBody />
      </Suspense>
    </main>
  );
}
