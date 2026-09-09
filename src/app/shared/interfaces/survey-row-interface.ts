import { Question } from "./question-interface";

/** Raw row shape as it comes back from the `surveys` table. */
export interface SurveyRow {
  id: number;
  category: string;
  title: string;
  description: string | null;
  ends_at: string | null;
  questions: Question[];
}
