import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Survey } from '../../interfaces/survey-interface';
import { QuestionAnswer } from '../../interfaces/survey-response-interface';
import { SurveyService } from '../../services/survey.service';
import { Button } from '../button/button';
import { buildResults, choiceQuestions, optionLabel } from './survey-results';

@Component({
  imports: [Button, DatePipe, RouterLink],
  selector: 'app-survey-view',
  styleUrl: './survey-view.scss',
  templateUrl: './survey-view.html',
})
export class SurveyView implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private surveyService = inject(SurveyService);
  private router = inject(Router);
  private stopListening?: () => void;
  /** Pending redirect to Home after completing the survey. */
  private goHomeTimer?: ReturnType<typeof setTimeout>;

  readonly survey = signal<Survey | null>(null);
  readonly responses = signal<QuestionAnswer[][]>([]);
  readonly selected = signal<Record<string, string[]>>({});
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly submitting = signal(false);
  readonly submitted = signal(false);
  /** Mobile results accordion; open by default. */
  readonly resultsOpen = signal(true);

  readonly optionLabel = optionLabel;

  readonly questions = computed(() => choiceQuestions(this.survey()?.questions ?? []));
  readonly results = computed(() => buildResults(this.survey()?.questions ?? [], this.responses()));
  readonly closed = computed(() => (this.survey()?.endsInDays ?? 0) < 0);
  readonly canSubmit = computed(
    () =>
      !this.closed() &&
      !this.submitting() &&
      this.questions().every((q) => (this.selected()[q.id]?.length ?? 0) > 0),
  );

  /** Loads the survey from the route id and keeps its live results in sync. */
  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      this.survey.set(await this.surveyService.getById(id));
    } catch (err) {
      console.error('Failed to load survey', err);
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }
    this.loading.set(false);
    await this.loadResponses(id);
    this.stopListening = this.surveyService.onResponsesChange(id, () => this.loadResponses(id));
  }

  ngOnDestroy() {
    this.stopListening?.();
    clearTimeout(this.goHomeTimer);
  }

  isSelected(questionId: string, optionId: string): boolean {
    return this.selected()[questionId]?.includes(optionId) ?? false;
  }

  /** Toggles an option; single-choice questions keep at most one pick. */
  toggle(questionId: string, optionId: string, multiple: boolean) {
    const current = this.selected()[questionId] ?? [];
    const picked = current.includes(optionId);
    const next = multiple
      ? picked
        ? current.filter((o) => o !== optionId)
        : [...current, optionId]
      : [optionId];
    this.selected.update((all) => ({ ...all, [questionId]: next }));
  }

  /** Stores the participant's picks, refreshes the results and returns to Home after 2 s. */
  async submit() {
    const survey = this.survey();
    if (!survey || !this.canSubmit()) return;
    this.submitting.set(true);
    try {
      const answers: QuestionAnswer[] = this.questions().map((q) => ({
        questionId: q.id,
        selectedOptionIds: this.selected()[q.id],
      }));
      await this.surveyService.submitResponse(survey.id, answers);
      this.submitted.set(true);
      this.goHomeTimer = setTimeout(() => this.router.navigate(['/']), 2000);
      await this.loadResponses(survey.id);
    } catch (err) {
      console.error('Failed to submit response', err);
    } finally {
      this.submitting.set(false);
    }
  }

  private async loadResponses(surveyId: number) {
    try {
      this.responses.set(await this.surveyService.getAnswers(surveyId));
    } catch (err) {
      console.error('Failed to load results', err);
    }
  }
}
