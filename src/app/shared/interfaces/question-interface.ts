export type QuestionType = 'single-choice' | 'multiple-choice' | 'text' | 'rating';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  /** Present for 'single-choice' / 'multiple-choice'. */
  options?: QuestionOption[];
}
