import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { ResultReader } from "@/components/practice/result-reader";

export const metadata = { title: "MCQ result" };

export default function McqResultPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Result" title="MCQ result" description="This result was scored on the server and stored in this browser." />
      <Container className="py-8">
        <ResultReader storageKey="prepbench.practice.mcqResult" />
      </Container>
    </main>
  );
}
