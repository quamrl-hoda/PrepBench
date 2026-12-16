import { dsaFoundationLessons } from "@/data/curriculum/lessons/dsa";
import { javaFoundationLessons } from "@/data/curriculum/lessons/java";
import { pythonFoundationLessons } from "@/data/curriculum/lessons/python";
import { sqlFoundationLessons } from "@/data/curriculum/lessons/sql";
import type { LessonBody } from "@/types/curriculum";

export const foundationLessons: Record<string, LessonBody> = {
  ...pythonFoundationLessons,
  ...javaFoundationLessons,
  ...sqlFoundationLessons,
  ...dsaFoundationLessons,
};
