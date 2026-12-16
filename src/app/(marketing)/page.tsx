import { CategoryExplore } from "@/components/landing/category-explore";
import { HeroSection } from "@/components/landing/hero-section";
import { PopularCourses } from "@/components/landing/popular-courses";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <PopularCourses />
      <CategoryExplore />
    </main>
  );
}