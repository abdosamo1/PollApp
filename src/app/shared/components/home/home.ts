import { Component, OnInit } from '@angular/core';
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
  allSurveys: Survey[] = [];

  get endingSoonSurveys(): Survey[] {
    return [...this.allSurveys]
      .sort((a, b) => a.endsInDays - b.endsInDays)
      .slice(0, 3);
  }

  constructor(private surveyService: SurveyService) {}

  async ngOnInit() {
    this.allSurveys = await this.surveyService.getAll();
  }

  async onSurveyCreated(modal: Modal) {
    modal.close();
    this.allSurveys = await this.surveyService.getAll();
  }
}
