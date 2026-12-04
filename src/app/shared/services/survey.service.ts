import { Injectable } from '@angular/core';

import { Question } from '../interfaces/question-interface';
import { Survey } from '../interfaces/survey-interface';
import { QuestionAnswer } from '../interfaces/survey-response-interface';
import { SurveyRow } from '../interfaces/survey-row-interface';
import { supabase } from './supabase-client';

/** Milliseconds per day. */
const DAY_MS = 1000 * 60 * 60 * 24;

/** Default number of surveys returned by `getEndingSoon`. */
const ENDING_SOON_LIMIT = 3;

/** Row shape sent to the `surveys` table on insert. */
type SurveyInsertRow = Omit<SurveyRow, 'id'>;

/** Columns needed for list/card views — skips the potentially large `questions` jsonb. */
const LIST_COLUMNS = 'id, category, title, description, ends_at';

/**
 * Days left until an end timestamp.
 *
 * @param endsAt - ISO end timestamp, or `null` without end date.
 * @returns Whole days left (negative once ended), or `null` without end date.
 */
function daysUntil(endsAt: string | null): number | null {
  if (!endsAt) return null;
  return Math.ceil((new Date(endsAt).getTime() - Date.now()) / DAY_MS);
}

/**
 * Maps a raw `surveys` row to the app model.
 *
 * @param row - Row from the `surveys` table.
 * @returns The survey, with `endsInDays` derived from `ends_at`.
 */
function toSurvey(row: SurveyRow): Survey {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description ?? null,
    endsAt: row.ends_at ?? null,
    endsInDays: daysUntil(row.ends_at),
    questions: row.questions ?? [],
  };
}

/**
 * Maps a create payload to the `surveys` table row shape.
 *
 * @param input - The create payload.
 * @returns The row to insert.
 */
function toRow(input: CreateSurveyInput): SurveyInsertRow {
  return {
    title: input.title,
    category: input.category,
    description: input.description,
    questions: input.questions,
    ends_at: input.endsAt ? input.endsAt.toISOString() : null,
  };
}

/** Payload for creating a survey. */
export interface CreateSurveyInput {
  title: string;
  category: string;
  description: string | null;
  endsAt: Date | null;
  questions: Question[];
}

@Injectable({ providedIn: 'root' })
export class SurveyService {
  /**
   * Loads every survey, ordered by end date ascending.
   *
   * @returns All surveys (without questions).
   */
  async getAll(): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select(LIST_COLUMNS)
      .order('ends_at', { ascending: true });

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  /**
   * Calls `callback` whenever a survey is inserted, updated or deleted (needs Realtime
   * enabled for the `surveys` table).
   *
   * @param callback - Called on every change.
   * @returns A function that stops listening.
   */
  onChange(callback: () => void): () => void {
    const channel = supabase
      .channel('surveys-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'surveys' }, callback)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Loads the surveys with an end date, soonest first.
   *
   * @param limit - Maximum number of surveys.
   * @returns Up to `limit` surveys.
   */
  async getEndingSoon(limit: number = ENDING_SOON_LIMIT): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select(LIST_COLUMNS)
      .not('ends_at', 'is', null)
      .order('ends_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  /**
   * Loads a single survey with all columns (including `questions`).
   *
   * @param id - Id of the survey.
   * @returns The survey.
   */
  async getById(id: number): Promise<Survey> {
    const { data, error } = await supabase.from('surveys').select('*').eq('id', id).single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  /**
   * Inserts a new survey.
   *
   * @param input - The create payload.
   * @returns The stored survey.
   */
  async create(input: CreateSurveyInput): Promise<Survey> {
    const { data, error } = await supabase.from('surveys').insert(toRow(input)).select().single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  /**
   * Loads the answer sets of every response stored for a survey.
   *
   * @param surveyId - Id of the survey.
   * @returns One answer set per response.
   */
  async getAnswers(surveyId: number): Promise<QuestionAnswer[][]> {
    const { data, error } = await supabase
      .from('responses')
      .select('answers')
      .eq('survey_id', surveyId);

    if (error) throw error;
    return (data as { answers: QuestionAnswer[] }[]).map((row) => row.answers ?? []);
  }

  /**
   * Calls `callback` whenever a response for `surveyId` is inserted, updated or deleted
   * (needs Realtime enabled for the `responses` table).
   *
   * @param surveyId - Id of the survey.
   * @param callback - Called on every change.
   * @returns A function that stops listening.
   */
  onResponsesChange(surveyId: number, callback: () => void): () => void {
    const channel = supabase
      .channel(`responses-${surveyId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'responses', filter: `survey_id=eq.${surveyId}` },
        callback,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Stores one participant's answers for a survey.
   *
   * @param surveyId - Id of the survey.
   * @param answers - The participant's answers.
   */
  async submitResponse(surveyId: number, answers: QuestionAnswer[]): Promise<void> {
    const { error } = await supabase.from('responses').insert({ survey_id: surveyId, answers });

    if (error) throw error;
  }
}
