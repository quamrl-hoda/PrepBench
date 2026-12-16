import { loadCurriculum } from "@/services/curriculum";
import { loadInterview } from "@/services/interview";
import { loadPractice } from "@/services/practice";
import { loadRoadmaps } from "@/services/roadmap";
import type { DashboardCatalog } from "@/lib/dashboard/catalog";

export async function readDashboardCatalog(): Promise<DashboardCatalog> {
  const [curriculum, practice, interview, roadmaps] = await Promise.all([
    loadCurriculum(),
    loadPractice(),
    loadInterview(),
    loadRoadmaps(),
  ]);
  const publishedSubjects = curriculum.snapshot.subjects.filter(
    (subject) => subject.status === "published",
  );
  const subjects = publishedSubjects
    .map((subject) => ({
      slug: subject.slug,
      title: subject.title,
      modules: curriculum.snapshot.modules
        .filter(
          (module) =>
            module.subjectSlug === subject.slug && module.status === "published",
        )
        .sort((a, b) => a.order - b.order)
        .map((module) => ({
          slug: module.slug,
          title: module.title,
          topics: curriculum.snapshot.topics
            .filter(
              (topic) =>
                topic.subjectSlug === subject.slug &&
                topic.moduleSlug === module.slug &&
                topic.status === "published",
            )
            .sort((a, b) => a.order - b.order)
            .map((topic) => ({ slug: topic.slug, title: topic.title })),
        }))
        .filter((module) => module.topics.length > 0),
    }))
    .filter((subject) => subject.modules.length > 0);

  const titleFor = (slug: string) =>
    subjects.find((subject) => subject.slug === slug)?.title ??
    practice.snapshot.exercises.find((item) => item.subjectSlug === slug)
      ?.subjectSlug ??
    slug;
  const topicTitle = (subjectSlug: string, topicSlug: string) =>
    curriculum.snapshot.topics.find(
      (topic) => topic.subjectSlug === subjectSlug && topic.slug === topicSlug,
    )?.title ?? topicSlug;

  return {
    subjects,
    exercises: practice.snapshot.exercises
      .filter((exercise) => exercise.status === "published")
      .map((exercise) => ({
        slug: exercise.slug,
        title: exercise.title,
        difficulty: exercise.difficulty,
        subjectSlug: exercise.subjectSlug,
        subjectTitle: titleFor(exercise.subjectSlug),
        topicSlug: exercise.topicSlug,
        topicTitle: topicTitle(exercise.subjectSlug, exercise.topicSlug),
      })),
    quizzes: practice.snapshot.quizzes
      .filter((quiz) => quiz.status === "published")
      .map((quiz) => ({
        slug: quiz.slug,
        title: quiz.title,
        subjectSlug: quiz.subjectSlug,
      })),
    questions: practice.snapshot.questions
      .filter((question) => question.status === "published")
      .map((question) => ({
        slug: question.slug,
        title: question.questionText.slice(0, 80),
        subjectSlug: question.subjectSlug,
        difficulty: question.difficulty,
        topicSlug: question.topicSlug,
      })),
    interviewQuestions: interview.snapshot.questions
      .filter((question) => question.status === "published")
      .map((question) => ({ slug: question.slug, title: question.title })),
    roadmaps: roadmaps.roadmaps.filter((roadmap) => roadmap.status === "published"),
  };
}
