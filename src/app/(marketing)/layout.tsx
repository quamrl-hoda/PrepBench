import { MarketingHeader } from "@/components/layout/marketing-header";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <MarketingHeader />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}