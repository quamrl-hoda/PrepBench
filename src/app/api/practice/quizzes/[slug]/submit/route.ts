import { apiBadRequest, apiError, apiNotFound, apiOk } from "@/lib/api-response";
import { gradePublished, readQuiz, storeAssessment } from "@/services/practice";
import { quizSubmitSchema } from "@/validations/practice";

type Context = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const { slug } = await context.params;
    const quiz = await readQuiz(slug);
    if (!quiz) return apiNotFound("Quiz not found.");
    const body = quizSubmitSchema.parse(await request.json());
    const bySlug = new Map(body.answers.map((answer) => [answer.slug, answer.response]));
    const answers = quiz.questions.map((question) => ({
      slug: question.slug,
      response: bySlug.get(question.slug) ?? "",
    }));
    const graded = await gradePublished(answers);
    await storeAssessment({
      quizSlug: slug,
      score: graded.score,
      totalMarks: graded.totalMarks,
      correctCount: graded.correctCount,
      incorrectCount: graded.incorrectCount,
      timeTakenSeconds: body.timeTakenSeconds,
      topicPerformance: graded.topicPerformance,
    });
    return apiOk({
      quiz: { slug: quiz.slug, title: quiz.title, passingMarks: quiz.passingMarks, totalMarks: quiz.totalMarks },
      ...graded,
      timeTakenSeconds: body.timeTakenSeconds ?? null,
      passed: graded.score >= quiz.passingMarks,
    });
  } catch (error) {
    if (error instanceof SyntaxError) return apiBadRequest("Send JSON.");
    return apiError(error);
  }
}
