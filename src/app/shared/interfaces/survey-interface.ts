import { Question } from './question-interface';

export interface Survey {
  id: number;
  category: string;
  title: string;
  description: string | null;
  endsAt: string | null;
  endsInDays: number | null;
  questions: Question[];
}
