import type { RoadmapCatalogEntry } from "@/types/roadmap";

export const roadmapCategories = [
  { slug: "ai-ml", name: "AI and machine learning" },
  { slug: "data", name: "Data and analytics" },
  { slug: "software", name: "Software development" },
  { slug: "web", name: "Web development" },
  { slug: "cloud", name: "Cloud and DevOps" },
  { slug: "security", name: "Cybersecurity" },
  { slug: "mobile", name: "Mobile development" },
  { slug: "emerging", name: "Emerging technologies" },
] as const;

function entry(
  categorySlug: string,
  title: string,
  slug: string,
  status: RoadmapCatalogEntry["status"],
): RoadmapCatalogEntry {
  const category = roadmapCategories.find((item) => item.slug === categorySlug);
  if (!category) throw new Error(categorySlug);
  return { title, slug, category: category.name, categorySlug, status };
}

export const roadmapCatalog: RoadmapCatalogEntry[] = [
  entry("ai-ml", "AI Engineer", "ai-engineer", "published"),
  entry("ai-ml", "Machine Learning Engineer", "machine-learning-engineer", "published"),
  entry("ai-ml", "Generative AI Engineer", "generative-ai-engineer", "published"),
  entry("ai-ml", "NLP Engineer", "nlp-engineer", "unavailable"),
  entry("ai-ml", "Computer Vision Engineer", "computer-vision-engineer", "unavailable"),
  entry("ai-ml", "Agentic AI Engineer", "agentic-ai-engineer", "unavailable"),
  entry("data", "Data Scientist", "data-scientist", "published"),
  entry("data", "Data Analyst", "data-analyst", "published"),
  entry("data", "Data Engineer", "data-engineer", "unavailable"),
  entry("data", "Business Analyst", "business-analyst", "unavailable"),
  entry("software", "Software Engineer", "software-engineer", "published"),
  entry("software", "Python Developer", "python-developer", "published"),
  entry("software", "Java Developer", "java-developer", "published"),
  entry("software", "C++ Developer", "cpp-developer", "unavailable"),
  entry("web", "Frontend Developer", "frontend-developer", "published"),
  entry("web", "Backend Developer", "backend-developer", "published"),
  entry("web", "Full Stack Developer", "full-stack-developer", "published"),
  entry("cloud", "Cloud Engineer", "cloud-engineer", "unavailable"),
  entry("cloud", "DevOps Engineer", "devops-engineer", "published"),
  entry(
    "cloud",
    "Site Reliability Engineer",
    "site-reliability-engineer",
    "unavailable",
  ),
  entry("security", "Security Analyst", "security-analyst", "unavailable"),
  entry("security", "Security Engineer", "security-engineer", "unavailable"),
  entry("mobile", "Android Developer", "android-developer", "unavailable"),
  entry("mobile", "iOS Developer", "ios-developer", "unavailable"),
  entry("mobile", "Flutter Developer", "flutter-developer", "unavailable"),
  entry("emerging", "Robotics Engineer", "robotics-engineer", "unavailable"),
  entry("emerging", "AI Research Engineer", "ai-research-engineer", "unavailable"),
];
