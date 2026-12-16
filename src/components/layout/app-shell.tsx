import { PrepBenchHeader } from "@/components/layout/prepbench-header";

type AppShellProps = {
  children: React.ReactNode;
};

/** Learning-first shell: global app header only (no marketing footer). */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <PrepBenchHeader />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}