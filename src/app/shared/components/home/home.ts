import { Component, OnInit, computed, signal } from '@angular/core';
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
export class Home implements OnInit {
  readonly allSurveys = signal<Survey[]>([]);
  readonly loading = signal(true);

  /** The three surveys with the nearest end date, soonest first. */
  readonly endingSoonSurveys = computed(() =>
    this.allSurveys()
      .filter((s): s is Survey & { endsInDays: number } => s.endsInDays !== null)
      .sort((a, b) => a.endsInDays - b.endsInDays)
      .slice(0, 3),
  );

  constructor(private surveyService: SurveyService) {}

  /** Loads the survey list once the component is initialised. */
  ngOnInit() {
    this.loadSurveys();
  }

  /** Closes the create-survey modal and refreshes the list. */
  onSurveyCreated(modal: Modal) {
    modal.close();
    this.loadSurveys();
  }

  /** Fetches all surveys into `allSurveys`, toggling `loading` around the request. */
  private async loadSurveys() {
    this.loading.set(true);
    try {
      this.allSurveys.set(await this.surveyService.getAll());
    } catch (err) {
      console.error('Failed to load surveys', err);
    } finally {
      this.loading.set(false);
    }
  }
}
