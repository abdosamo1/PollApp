import { Injectable } from '@angular/core';
import { supabase } from './supabase-client';
import { Survey } from '../interfaces/survey-interface';
import { Question } from '../interfaces/question-interface';
import { QuestionAnswer } from '../interfaces/survey-response-interface';
import { SurveyRow } from '../interfaces/survey-row-interface';

const DAY_MS = 1000 * 60 * 60 * 24;

/** Columns needed for list/card views — skips the potentially large `questions` jsonb. */
const LIST_COLUMNS = 'id, category, title, description, ends_at';

/** Maps a raw `surveys` row to the app model, deriving `endsInDays` from `ends_at`. */
function toSurvey(row: SurveyRow): Survey {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description ?? null,
    endsInDays: row.ends_at
      ? Math.ceil((new Date(row.ends_at).getTime() - Date.now()) / DAY_MS)
      : null,
    questions: row.questions ?? [],
  };
}

/** Maps a create payload to the `surveys` table row shape. */
function toRow(input: CreateSurveyInput) {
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
  /** Returns every survey, ordered by end date ascending. */
  async getAll(): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select(LIST_COLUMNS)
      .order('ends_at', { ascending: true });

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  /** Returns the `limit` surveys with an end date, soonest first. */
  async getEndingSoon(limit = 3): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select(LIST_COLUMNS)
      .not('ends_at', 'is', null)
      .order('ends_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  /** Returns a single survey with all columns (including `questions`). */
  async getById(id: number): Promise<Survey> {
    const { data, error } = await supabase
      .from('surveys')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  /** Inserts a new survey and returns the stored record. */
  async create(input: CreateSurveyInput): Promise<Survey> {
    const { data, error } = await supabase
      .from('surveys')
      .insert(toRow(input))
      .select()
      .single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  /** Stores one participant's answers for a survey. */
  async submitResponse(surveyId: number, answers: QuestionAnswer[]): Promise<void> {
    const { error } = await supabase
      .from('responses')
      .insert({ survey_id: surveyId, answers });

    if (error) throw error;
  }
}
