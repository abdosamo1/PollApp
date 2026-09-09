import { Question } from "./question-interface";

export interface SurveyRow {
  id: number;
  category: string;
  title: string;
  ends_at: string;
  questions: Question[];
}