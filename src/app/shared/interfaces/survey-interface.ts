import { Question } from './question-interface';

export interface Survey {
  id: number;
  category: string;
  title: string;
  endsInDays: number;
  questions: Question[];
}
