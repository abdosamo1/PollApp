import { Injectable } from '@angular/core';
import { supabase } from './supabase-client';
import { Survey } from '../interfaces/survey-interface';
import { QuestionAnswer } from '../interfaces/survey-response-interface';
import { SurveyRow } from '../interfaces/survey-row-interface';



function toSurvey(row: SurveyRow): Survey {
  const endsInDays = Math.ceil(
    (new Date(row.ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return {
    id: row.id,
    category: row.category,
    title: row.title,
    endsInDays,
    questions: row.questions ?? [],
  };
}

@Injectable({ providedIn: 'root' })
export class SurveyService {
  async getAll(): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select('*')
      .order('ends_at', { ascending: true });

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  async getEndingSoon(limit = 3): Promise<Survey[]> {
    const { data, error } = await supabase
      .from('surveys')
      .select('*')
      .order('ends_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data as SurveyRow[]).map(toSurvey);
  }

  async getById(id: number): Promise<Survey> {
    const { data, error } = await supabase
      .from('surveys')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  async create(survey: Pick<Survey, 'category' | 'title' | 'questions'> & { endsAt: Date }): Promise<Survey> {
    const { data, error } = await supabase
      .from('surveys')
      .insert({
        category: survey.category,
        title: survey.title,
        questions: survey.questions,
        ends_at: survey.endsAt.toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return toSurvey(data as SurveyRow);
  }

  async submitResponse(surveyId: number, answers: QuestionAnswer[]): Promise<void> {
    const { error } = await supabase
      .from('responses')
      .insert({ survey_id: surveyId, answers });

    if (error) throw error;
  }
}
