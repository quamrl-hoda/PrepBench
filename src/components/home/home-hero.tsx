import { BookOpen, Code, MessageSquare } from "lucide-react";

import { FeaturedLearningCard } from "@/components/home/featured-learning-card";
import { HeroDescription } from "@/components/home/hero-description";
import { HeroHeading } from "@/components/home/hero-heading";
import { LearningBenefitCard } from "@/components/home/learning-benefit-card";
import { LearningImage } from "@/components/home/learning-image";
import { TechnologyHighlightCard } from "@/components/home/technology-highlight-card";
import { Container } from "@/components/shared/container";

const benefits = [
  {
    icon: BookOpen,
    title: "Structured Learning",
    description:
      "Progress through modules and topics in a clear order—from fundamentals to job-ready depth.",
  },
  {
    icon: Code,
    title: "Hands-on Practice",
    description:
      "Apply what you learn with quizzes and coding drills tied to each subject and skill area.",
  },
  {
    icon: MessageSquare,
    title: "Interview Preparation",
    description:
      "Practice technical and behavioral interview patterns alongside your study path.",
  },
] as const;

export function HomeHero() {
  return (
    <div className="bg-background">
      <Container className="pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24">
        <span className="inline-flex items-center rounded-full bg-[#315DA8]/10 px-4 py-1.5 text-sm font-medium text-[#315DA8]">
          <span className="mr-2 size-1.5 rounded-full bg-[#315DA8]" aria-hidden />
          Learning &amp; Career Platform
        </span>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16 lg:pt-4">
          <HeroHeading />
          <HeroDescription />
        </div>

        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-2 lg:items-stretch lg:gap-8">
          <div className="flex flex-col gap-6">
            <TechnologyHighlightCard />
            <FeaturedLearningCard />
          </div>
          <LearningImage priority className="min-h-[280px] lg:min-h-[420px]" />
        </div>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => (
            <li key={b.title}>
              <LearningBenefitCard
                icon={b.icon}
                title={b.title}
                description={b.description}
              />
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}