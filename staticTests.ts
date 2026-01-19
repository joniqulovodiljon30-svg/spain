import { ExamData } from "../types";
import { SPANISH_FINAL_A } from "./spanish_final";
import { SPANISH_FINAL_B } from "./spanish_final_b";
import { SPANISH_FINAL_C } from "./spanish_final_c";
import { SPANISH_FINAL_D } from "./spanish_final_d";

// Bu yerda barcha statik (o'zgarmas) testlar ro'yxati turadi.
// Yangi test fayli yaratganingizda, uni bu yerga import qiling va ro'yxatga qo'shing.

export const STATIC_EXAMS: ExamData[] = [
  SPANISH_FINAL_A,
  SPANISH_FINAL_B,
  SPANISH_FINAL_C,
  SPANISH_FINAL_D,
  // Kelajakda:
  // KOREAN_TEST_V1,
  // OTHER_TEST_V2
];