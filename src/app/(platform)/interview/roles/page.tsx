import { Suspense } from "react";

import { RolePreparationCard } from "@/components/interview/role-preparation-card";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { readInterviewHome } from "@/services/interview";

export const metadata = { title: "Role preparation" };

async function RolesBody() {
  const home = await readInterviewHome();
  return (
    <Container className="py-8">
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {home.roles.map((role) => (
          <li key={role.slug}>
            <RolePreparationCard slug={role.slug} name={role.name} description={role.description} skillCount={role.requiredSkills.length} />
          </li>
        ))}
      </ul>
    </Container>
  );
}

export default function RolesPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Roles" title="Role-based preparation" description="Each role points at skills and at interview questions that are already published." />
      <Suspense fallback={<Container className="py-8 text-sm text-muted-foreground">Loading roles…</Container>}>
        <RolesBody />
      </Suspense>
    </main>
  );
}
