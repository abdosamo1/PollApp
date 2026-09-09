export const SURVEY_CATEGORIES = [
  'Team activities',
  'Health & Wellness',
  'Gaming & Entertainment',
  'Healthy Lifestyle',
  'Workplace Culture',
  'Other',
] as const;

export type SurveyCategory = (typeof SURVEY_CATEGORIES)[number];
