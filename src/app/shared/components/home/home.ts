import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Survey } from '../../interfaces/survey-interface';
import { SurveyService } from '../../services/survey.service';
import { HomeIntro } from '../home-intro/home-intro';
import { Modal } from '../modal/modal';
import { NewSurvey } from '../new-survey/new-survey';
import { SurveysEndingSoon } from '../surveys-ending-soon/surveys-ending-soon';
import { SurveysList } from '../surveys-list/surveys-list';

/** How many cards the "Ending soon" row shows. */
const ENDING_SOON_COUNT = 3;

/** A survey that has an end date. */
type DatedSurvey = Survey & { endsInDays: number };

/**
 * Checks whether a survey is still running and has an end date.
 *
 * @param survey - The survey to check.
 * @returns `true` for surveys ending today or later.
 */
function isRunningWithEndDate(survey: Survey): survey is DatedSurvey {
  return survey.endsInDays !== null && survey.endsInDays >= 0;
}

@Component({
  imports: [HomeIntro, SurveysList, SurveysEndingSoon, Modal, NewSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  private surveyService = inject(SurveyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = viewChild.required(Modal);
  private stopListening?: () => void;

  readonly allSurveys = signal<Survey[]>([]);
  readonly loading = signal<boolean>(true);

  /** The still-running surveys with the nearest end date, soonest first. */
  readonly endingSoonSurveys: Signal<DatedSurvey[]> = computed(() =>
    this.allSurveys()
      .filter(isRunningWithEndDate)
      .sort((a, b) => a.endsInDays - b.endsInDays)
      .slice(0, ENDING_SOON_COUNT),
  );

  /**
   * Loads the survey list and keeps it in sync with DB changes.
   */
  ngOnInit(): void {
    this.loadSurveys();
    this.stopListening = this.surveyService.onChange(() => this.loadSurveys(false));
  }

  /**
   * Opens the create-survey overlay when arriving via the header's "Create survey" button.
   */
  ngAfterViewInit(): void {
    if (!this.route.snapshot.queryParamMap.has('create')) return;
    this.modal().open();
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  /**
   * Stops listening for DB changes.
   */
  ngOnDestroy(): void {
    this.stopListening?.();
  }

  /**
   * Closes the create-survey modal and opens the survey that was just created.
   *
   * @param modal - The create-survey modal.
   * @param surveyId - Id of the new survey.
   */
  onSurveyCreated(modal: Modal, surveyId: number): void {
    modal.close();
    this.router.navigate(['/survey', surveyId]);
  }

  /**
   * Fetches all surveys into `allSurveys`.
   *
   * @param showLoading - Whether to show the loading skeletons during the request.
   */
  private async loadSurveys(showLoading: boolean = true): Promise<void> {
    if (showLoading) this.loading.set(true);
    try {
      this.allSurveys.set(await this.surveyService.getAll());
    } catch (err) {
      console.error('Failed to load surveys', err);
    } finally {
      this.loading.set(false);
    }
  }
}
