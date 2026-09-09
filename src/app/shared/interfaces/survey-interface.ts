import { Question } from './question-interface';

export interface Survey {
  id: number;
  category: string;
  title: string;
  description: string | null;
  /** Days until the survey ends. `null` when no end date was set. */
  endsInDays: number | null;
  questions: Question[];
}
