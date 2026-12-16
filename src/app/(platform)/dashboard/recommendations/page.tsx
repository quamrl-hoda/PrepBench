import { RecommendationCard } from "@/components/dashboard/recommendation-card";

export const metadata = { title: "Recommendations" };

export default function RecommendationsDashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-semibold">Recommendations</h1>
      <p className="text-sm text-muted-foreground">
        Each suggestion names the progress rule that produced it. Nothing here calls a
        model.
      </p>
      <RecommendationCard />
    </div>
  );
}
