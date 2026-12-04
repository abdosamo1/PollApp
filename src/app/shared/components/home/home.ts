import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HomeIntro } from '../home-intro/home-intro';
import { SurveysList } from '../surveys-list/surveys-list';
import { SurveysEndingSoon } from '../surveys-ending-soon/surveys-ending-soon';
import { Modal } from '../modal/modal';
import { NewSurvey } from '../new-survey/new-survey';
import { Survey } from '../../interfaces/survey-interface';
import { SurveyService } from '../../services/survey.service';

@Component({
  imports: [HomeIntro, SurveysList, SurveysEndingSoon, Modal, NewSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  readonly allSurveys = signal<Survey[]>([]);
  readonly loading = signal(true);

  /** The three still-running surveys with the nearest end date, soonest first. */
  readonly endingSoonSurveys = computed(() =>
    this.allSurveys()
      .filter((s): s is Survey & { endsInDays: number } => s.endsInDays !== null && s.endsInDays >= 0)
      .sort((a, b) => a.endsInDays - b.endsInDays)
      .slice(0, 3),
  );

  constructor(private surveyService: SurveyService) {}

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = viewChild.required(Modal);
  private stopListening?: () => void;

  /** Loads the survey list and keeps it in sync with DB changes. */
  ngOnInit() {
    this.loadSurveys();
    this.stopListening = this.surveyService.onChange(() => this.loadSurveys(false));
  }

  /** Opens the create-survey overlay when arriving via the header's "Create survey" button. */
  ngAfterViewInit() {
    if (!this.route.snapshot.queryParamMap.has('create')) return;
    this.modal().open();
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  ngOnDestroy() {
    this.stopListening?.();
  }

  /** Closes the create-survey modal and opens the survey that was just created. */
  onSurveyCreated(modal: Modal, surveyId: number) {
    modal.close();
    this.router.navigate(['/survey', surveyId]);
  }

  /** Fetches all surveys into `allSurveys`; `showLoading` toggles the skeletons around the request. */
  private async loadSurveys(showLoading = true) {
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
