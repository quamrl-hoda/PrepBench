import { PrepBenchHeader } from "@/components/layout/prepbench-header";
import { SiteFooter } from "@/components/layout/site-footer";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <PrepBenchHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}