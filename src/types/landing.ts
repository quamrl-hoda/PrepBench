export interface LandingCourse {
  id: string;
  slug: string;
  category: string;
  categoryTone: "sky" | "violet" | "rose" | "amber";
  level: string;
  title: string;
  description: string;
  enrollment: string;
  rating: number;
  duration: string;
  imageTone: string;
}

export interface LandingCategoryCard {
  id: string;
  slug: string;
  title: string;
  courseCount: string;
  icon: "design" | "finance" | "marketing" | "data";
  tone: "sky" | "violet" | "rose" | "amber";
}