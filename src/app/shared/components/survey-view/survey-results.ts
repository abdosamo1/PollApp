import { Question, QuestionOption } from '../../interfaces/question-interface';
import { QuestionAnswer } from '../../interfaces/survey-response-interface';
import { optionLabel } from '../../utils/option-label';

/** Multiplier from a share (0–1) to a percentage. */
const PERCENT = 100;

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

/**
 * Keeps only questions that have options to pick from.
 *
 * @param questions - All questions of a survey.
 * @returns The choice questions.
 */
export function choiceQuestions(questions: Question[]): ChoiceQuestion[] {
  return questions.filter((q): q is ChoiceQuestion => !!q.options?.length);
}

/**
 * How often each option of a question was picked across all response answer sets.
 *
 * @param question - The question to count.
 * @param responses - Answer sets of all responses.
 * @returns Pick count per option id.
 */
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

/**
 * Turns pick counts into a rounded percentage.
 *
 * @param count - Picks of one option.
 * @param total - Picks of all options of the question.
 * @returns The share in percent, 0 when nothing was picked.
 */
function toPercent(count: number, total: number): number {
  return total ? Math.round((count / total) * PERCENT) : 0;
}

/**
 * Builds the result bars of one question.
 *
 * @param question - The question to evaluate.
 * @param responses - Answer sets of all responses.
 * @returns Label and percentage per option.
 */
function buildQuestionResult(
  question: ChoiceQuestion,
  responses: QuestionAnswer[][],
): QuestionResult {
  const counts = countSelections(question, responses);
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  const options = question.options.map((option, i) => ({
    id: option.id,
    label: optionLabel(i),
    percent: toPercent(counts.get(option.id) ?? 0, total),
  }));
  return { id: question.id, text: question.text, options };
}

/**
 * Per-option percentages of all picks made for each question (each question sums to ~100%).
 *
 * @param questions - All questions of a survey.
 * @param responses - Answer sets of all responses.
 * @returns One result per choice question.
 */
export function buildResults(
  questions: Question[],
  responses: QuestionAnswer[][],
): QuestionResult[] {
  return choiceQuestions(questions).map((question) => buildQuestionResult(question, responses));
}
