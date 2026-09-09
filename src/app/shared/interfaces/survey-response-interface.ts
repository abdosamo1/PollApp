export interface QuestionAnswer {
  questionId: string;
  selectedOptionIds?: string[]; 
  text?: string;                
  ratingValue?: number;         
}

export interface SurveyResponse {
  id: number;
  surveyId: number;
  submittedAt: string;
  answers: QuestionAnswer[];
}
