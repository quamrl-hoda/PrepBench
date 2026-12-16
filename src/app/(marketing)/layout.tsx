import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <LandingHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <LandingFooter />
    </div>
  );
}