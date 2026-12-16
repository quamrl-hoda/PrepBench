import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { interviewPacks } from "@/data/mock/interview";

export const metadata = { title: "Interview preparation" };

export default function InterviewPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Careers"
        title="Interview preparation"
        description="Packaged loops for technical, behavioral, and company-style interviews."
      />
      <Container className="py-10">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {interviewPacks.map((pack) => (
            <li key={pack.id}>
              <Card className="h-full shadow-sm">
                <CardHeader>
                  <Badge variant="secondary" className="w-fit capitalize">
                    {pack.difficulty}
                  </Badge>
                  <CardTitle className="text-lg">{pack.title}</CardTitle>
                  <CardDescription>{pack.companyStyle}</CardDescription>
                  <p className="text-sm text-muted-foreground">
                    {pack.topicCount} practice prompts
                  </p>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}