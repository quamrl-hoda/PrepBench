import type {
  CategoryListItem,
  CurriculumSnapshot,
  LessonBody,
  ModuleRecord,
  PageMeta,
  SubjectDetail,
  SubjectListItem,
  SubjectQuery,
  SubjectRecord,
  SyllabusModule,
  TopicDetail,
  TopicRecord,
} from "@/types/curriculum";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function publishedSnapshot(snapshot: CurriculumSnapshot): CurriculumSnapshot {
  const categories = snapshot.categories.filter((item) => item.status === "published");
  const categorySlugs = new Set(categories.map((item) => item.slug));
  const subjects = snapshot.subjects.filter(
    (item) => item.status === "published" && categorySlugs.has(item.categorySlug),
  );
  const subjectSlugs = new Set(subjects.map((item) => item.slug));
  const modules = snapshot.modules.filter(
    (item) => item.status === "published" && subjectSlugs.has(item.subjectSlug),
  );
  const moduleKeys = new Set(modules.map((item) => `${item.subjectSlug}:${item.slug}`));
  const topics = snapshot.topics.filter(
    (item) =>
      item.status === "published" && moduleKeys.has(`${item.subjectSlug}:${item.moduleSlug}`),
  );
  const topicKeys = new Set(topics.map((item) => `${item.subjectSlug}:${item.slug}`));
  const lessons = snapshot.lessons.filter((item) =>
    topicKeys.has(`${item.subjectSlug}:${item.topicSlug}`),
  );

  return { categories, subjects, modules, topics, lessons };
}

function categoryName(snapshot: CurriculumSnapshot, slug: string): string {
  return snapshot.categories.find((item) => item.slug === slug)?.name ?? slug;
}

function modulesFor(snapshot: CurriculumSnapshot, subjectSlug: string): ModuleRecord[] {
  return snapshot.modules
    .filter((item) => item.subjectSlug === subjectSlug)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

function topicsFor(snapshot: CurriculumSnapshot, subjectSlug: string, moduleSlug?: string): TopicRecord[] {
  return snapshot.topics
    .filter(
      (item) =>
        item.subjectSlug === subjectSlug && (moduleSlug ? item.moduleSlug === moduleSlug : true),
    )
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function durationLabel(subject: SubjectRecord, topics: TopicRecord[]): string {
  if (topics.length === 0) return subject.estimatedDuration;
  const minutes = topics.reduce((total, topic) => total + topic.estimatedMinutes, 0);
  const hours = Math.max(1, Math.round(minutes / 60));
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

function toListItem(snapshot: CurriculumSnapshot, subject: SubjectRecord): SubjectListItem {
  const modules = modulesFor(snapshot, subject.slug);
  const topics = topicsFor(snapshot, subject.slug);
  return {
    slug: subject.slug,
    title: subject.title,
    description: subject.description,
    categorySlug: subject.categorySlug,
    categoryName: categoryName(snapshot, subject.categorySlug),
    difficulty: subject.difficulty,
    estimatedDuration: durationLabel(subject, topics),
    moduleCount: modules.length,
    topicCount: topics.length,
    tags: subject.tags,
    hasCurriculum: modules.length > 0 && topics.length > 0,
    order: subject.order,
  };
}

function toSyllabus(snapshot: CurriculumSnapshot, subjectSlug: string): SyllabusModule[] {
  return modulesFor(snapshot, subjectSlug).map((module) => ({
    id: `${subjectSlug}/${module.slug}`,
    slug: module.slug,
    title: module.title,
    description: module.description,
    learningObjectives: module.learningObjectives,
    order: module.order,
    topics: topicsFor(snapshot, subjectSlug, module.slug).map((topic) => ({
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      difficulty: topic.difficulty,
      estimatedMinutes: topic.estimatedMinutes,
      learningObjectives: topic.learningObjectives,
      order: topic.order,
    })),
  }));
}

export function listCategories(snapshot: CurriculumSnapshot): CategoryListItem[] {
  const published = publishedSnapshot(snapshot);
  return published.categories
    .slice()
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      description: category.description,
      icon: category.icon,
      thumbnail: category.thumbnail,
      order: category.order,
      subjectCount: published.subjects.filter((subject) => subject.categorySlug === category.slug)
        .length,
    }));
}

export function getCategory(
  snapshot: CurriculumSnapshot,
  slug: string,
): (CategoryListItem & { subjects: SubjectListItem[] }) | null {
  const category = listCategories(snapshot).find((item) => item.slug === slug);
  if (!category) return null;
  const published = publishedSnapshot(snapshot);
  const subjects = published.subjects
    .filter((subject) => subject.categorySlug === slug)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .map((subject) => toListItem(published, subject));
  return { ...category, subjects };
}

export function listSubjects(
  snapshot: CurriculumSnapshot,
  query: SubjectQuery,
): { data: SubjectListItem[]; meta: PageMeta } {
  const published = publishedSnapshot(snapshot);
  const needle = query.q?.trim().toLowerCase();
  const pattern = needle ? new RegExp(escapeRegex(needle), "i") : null;

  const filtered = published.subjects.filter((subject) => {
    if (query.category && subject.categorySlug !== query.category) return false;
    if (query.difficulty && subject.difficulty !== query.difficulty) return false;
    if (!pattern) return true;
    return (
      pattern.test(subject.title) ||
      pattern.test(subject.description) ||
      subject.tags.some((tag) => pattern.test(tag))
    );
  });

  const sorted = filtered.slice().sort((a, b) => {
    if (needle) {
      const rank = (title: string) => {
        const value = title.toLowerCase();
        if (value === needle) return 0;
        if (value.startsWith(needle)) return 1;
        if (value.includes(needle)) return 2;
        return 3;
      };
      const byRank = rank(a.title) - rank(b.title);
      if (byRank !== 0) return byRank;
    }
    if (query.sort === "title") {
      return a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug);
    }
    return a.order - b.order || a.title.localeCompare(b.title);
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const start = (query.page - 1) * query.limit;
  const data = sorted.slice(start, start + query.limit).map((subject) => toListItem(published, subject));

  return {
    data,
    meta: { page: query.page, limit: query.limit, total, totalPages },
  };
}

export function getSubject(snapshot: CurriculumSnapshot, slug: string): SubjectDetail | null {
  const published = publishedSnapshot(snapshot);
  const subject = published.subjects.find((item) => item.slug === slug);
  if (!subject) return null;
  const item = toListItem(published, subject);
  const related = published.subjects
    .filter((candidate) => candidate.categorySlug === subject.categorySlug && candidate.slug !== slug)
    .sort((a, b) => a.order - b.order)
    .slice(0, 3)
    .map((candidate) => toListItem(published, candidate));

  return {
    ...item,
    prerequisites: subject.prerequisites,
    skills: subject.skills,
    learningObjectives: subject.learningObjectives,
    modules: toSyllabus(published, slug),
    related,
  };
}

export function listModules(snapshot: CurriculumSnapshot, subjectSlug: string): SyllabusModule[] | null {
  const subject = getSubject(snapshot, subjectSlug);
  if (!subject) return null;
  return subject.modules;
}

export function listTopicsForModule(
  snapshot: CurriculumSnapshot,
  moduleId: string,
): { subjectSlug: string; module: SyllabusModule } | null {
  const published = publishedSnapshot(snapshot);
  for (const subject of published.subjects) {
    const modules = toSyllabus(published, subject.slug);
    const match = modules.find((item) => item.id === moduleId || item.slug === moduleId);
    if (match) return { subjectSlug: subject.slug, module: match };
  }
  return null;
}

function lessonFor(snapshot: CurriculumSnapshot, subjectSlug: string, topicSlug: string): LessonBody | null {
  const lesson = publishedSnapshot(snapshot).lessons.find(
    (item) => item.subjectSlug === subjectSlug && item.topicSlug === topicSlug,
  );
  if (!lesson) return null;
  return {
    introduction: lesson.introduction,
    theorySections: lesson.theorySections,
    codeExamples: lesson.codeExamples,
    realWorldExamples: lesson.realWorldExamples,
    keyTakeaways: lesson.keyTakeaways,
  };
}

export function getTopic(
  snapshot: CurriculumSnapshot,
  topicSlug: string,
  subjectSlug?: string,
): TopicDetail | { error: "ambiguous" } | null {
  const published = publishedSnapshot(snapshot);
  const matches = published.topics.filter(
    (topic) => topic.slug === topicSlug && (!subjectSlug || topic.subjectSlug === subjectSlug),
  );
  if (matches.length === 0) return null;
  if (matches.length > 1) return { error: "ambiguous" };

  const topic = matches[0];
  const subject = published.subjects.find((item) => item.slug === topic.subjectSlug);
  const syllabusModule = published.modules.find(
    (item) => item.subjectSlug === topic.subjectSlug && item.slug === topic.moduleSlug,
  );
  if (!subject || !syllabusModule) return null;
  const modules = toSyllabus(published, subject.slug);
  const topicCount = modules.reduce((total, item) => total + item.topics.length, 0);

  return {
    subjectSlug: subject.slug,
    subjectTitle: subject.title,
    moduleSlug: syllabusModule.slug,
    moduleTitle: syllabusModule.title,
    topic: {
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      difficulty: topic.difficulty,
      estimatedMinutes: topic.estimatedMinutes,
      learningObjectives: topic.learningObjectives,
      order: topic.order,
    },
    lesson: lessonFor(published, subject.slug, topic.slug),
    modules,
    moduleCount: modules.length,
    topicCount,
  };
}

export function subjectStaticParams(snapshot: CurriculumSnapshot): { subjectSlug: string }[] {
  return publishedSnapshot(snapshot).subjects.map((subject) => ({ subjectSlug: subject.slug }));
}

export function topicStaticParams(
  snapshot: CurriculumSnapshot,
): { subjectSlug: string; topicId: string }[] {
  return publishedSnapshot(snapshot).topics.map((topic) => ({
    subjectSlug: topic.subjectSlug,
    topicId: topic.slug,
  }));
}
