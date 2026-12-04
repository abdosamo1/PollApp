import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, Signal, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Survey } from '../../interfaces/survey-interface';
import { QuestionAnswer } from '../../interfaces/survey-response-interface';
import { SurveyService } from '../../services/survey.service';
import { optionLabel } from '../../utils/option-label';
import { Button } from '../button/button';
import { ChoiceQuestion, QuestionResult, buildResults, choiceQuestions } from './survey-results';

/** Wait after completing a survey before returning to Home. */
const REDIRECT_DELAY_MS = 2000;

@Component({
  imports: [Button, DatePipe, RouterLink],
  selector: 'app-survey-view',
  styleUrls: ['./survey-view.scss', './survey-view-results.scss'],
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
  readonly loading = signal<boolean>(true);
  readonly notFound = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly submitted = signal<boolean>(false);
  /** Mobile results accordion; open by default. */
  readonly resultsOpen = signal<boolean>(true);

  readonly optionLabel = optionLabel;

  readonly questions: Signal<ChoiceQuestion[]> = computed(() =>
    choiceQuestions(this.survey()?.questions ?? []),
  );
  readonly results: Signal<QuestionResult[]> = computed(() =>
    buildResults(this.survey()?.questions ?? [], this.responses()),
  );
  readonly closed: Signal<boolean> = computed(() => (this.survey()?.endsInDays ?? 0) < 0);
  readonly allAnswered: Signal<boolean> = computed(() =>
    this.questions().every((q) => (this.selected()[q.id]?.length ?? 0) > 0),
  );
  readonly canSubmit: Signal<boolean> = computed(
    () => !this.closed() && !this.submitting() && this.allAnswered(),
  );

  /**
   * Loads the survey from the route id and keeps its live results in sync.
   */
  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const found = await this.loadSurvey(id);
    this.loading.set(false);
    if (!found) return;
    await this.loadResponses(id);
    this.stopListening = this.surveyService.onResponsesChange(id, () => this.loadResponses(id));
  }

  /**
   * Stops the live results and any pending redirect.
   */
  ngOnDestroy(): void {
    this.stopListening?.();
    clearTimeout(this.goHomeTimer);
  }

  /**
   * Checks whether an option is currently picked.
   *
   * @param questionId - Id of the question.
   * @param optionId - Id of the option.
   * @returns `true` when picked.
   */
  isSelected(questionId: string, optionId: string): boolean {
    return this.selected()[questionId]?.includes(optionId) ?? false;
  }

  /**
   * Toggles an option; single-choice questions keep at most one pick.
   *
   * @param questionId - Id of the question.
   * @param optionId - Id of the clicked option.
   * @param multiple - Whether the question allows several picks.
   */
  toggle(questionId: string, optionId: string, multiple: boolean): void {
    const current = this.selected()[questionId] ?? [];
    const next = multiple ? this.togglePick(current, optionId) : [optionId];
    this.selected.update((all) => ({ ...all, [questionId]: next }));
  }

  /**
   * Stores the participant's picks, refreshes the results and returns to Home after a delay.
   */
  async submit(): Promise<void> {
    const survey = this.survey();
    if (!survey || !this.canSubmit()) return;
    this.submitting.set(true);
    try {
      await this.surveyService.submitResponse(survey.id, this.buildAnswers());
      this.submitted.set(true);
      this.goHomeTimer = setTimeout(() => this.router.navigate(['/']), REDIRECT_DELAY_MS);
      await this.loadResponses(survey.id);
    } catch (err) {
      console.error('Failed to submit response', err);
    } finally {
      this.submitting.set(false);
    }
  }

  /**
   * Adds or removes one option from a multiple-choice pick list.
   *
   * @param current - Currently picked option ids.
   * @param optionId - The clicked option.
   * @returns The new pick list.
   */
  private togglePick(current: string[], optionId: string): string[] {
    const isPicked = current.includes(optionId);
    return isPicked ? current.filter((id) => id !== optionId) : [...current, optionId];
  }

  /**
   * Collects the current picks as answers for the service.
   *
   * @returns One answer per question.
   */
  private buildAnswers(): QuestionAnswer[] {
    return this.questions().map((q) => ({
      questionId: q.id,
      selectedOptionIds: this.selected()[q.id],
    }));
  }

  /**
   * Loads the survey into `survey`, or flags it as not found.
   *
   * @param id - Id from the route.
   * @returns `true` when the survey was found.
   */
  private async loadSurvey(id: number): Promise<boolean> {
    try {
      this.survey.set(await this.surveyService.getById(id));
      return true;
    } catch (err) {
      console.error('Failed to load survey', err);
      this.notFound.set(true);
      return false;
    }
  }

  /**
   * Loads all response answer sets of the survey into `responses`.
   *
   * @param surveyId - Id of the survey.
   */
  private async loadResponses(surveyId: number): Promise<void> {
    try {
      this.responses.set(await this.surveyService.getAnswers(surveyId));
    } catch (err) {
      console.error('Failed to load results', err);
    }
  }
}
