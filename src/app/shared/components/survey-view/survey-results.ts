import { Question, QuestionOption } from '../../interfaces/question-interface';
import { QuestionAnswer } from '../../interfaces/survey-response-interface';

/** A choice question — the only kind the survey page renders. */
export type ChoiceQuestion = Question & { options: QuestionOption[] };

export interface OptionResult {
  id: string;
  label: string;
  percent: number;
}

export interface QuestionResult {
  id: string;
  text: string;
  options: OptionResult[];
}

/** Keeps only questions that have options to pick from. */
export function choiceQuestions(questions: Question[]): ChoiceQuestion[] {
  return questions.filter((q): q is ChoiceQuestion => !!q.options?.length);
}

/** Letter label for an option: 0 -> "A", 1 -> "B", ... */
export function optionLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

/** How often each option of `question` was picked across all response answer sets. */
function countSelections(
  question: ChoiceQuestion,
  responses: QuestionAnswer[][],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const answers of responses) {
    const answer = answers.find((a) => a.questionId === question.id);
    for (const id of answer?.selectedOptionIds ?? []) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}

/** Per-option percentages of all picks made for each question (each question sums to ~100%). */
export function buildResults(
  questions: Question[],
  responses: QuestionAnswer[][],
): QuestionResult[] {
  return choiceQuestions(questions).map((question) => {
    const counts = countSelections(question, responses);
    const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
    return {
      id: question.id,
      text: question.text,
      options: question.options.map((option, i) => ({
        id: option.id,
        label: optionLabel(i),
        percent: total ? Math.round(((counts.get(option.id) ?? 0) / total) * 100) : 0,
      })),
    };
  });
}
