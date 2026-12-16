import { LinkButton } from "@/components/shared/link-button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">404</p>
      <h1 className="font-heading text-3xl font-semibold">That page is not in the catalog</h1>
      <p className="max-w-md text-muted-foreground">
        The subject or topic slug does not match a published record.
      </p>
      <LinkButton href="/explore">Back to subjects</LinkButton>
    </main>
  );
}
