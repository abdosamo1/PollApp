import { Component, Input } from '@angular/core';
import { Survey } from '../../interfaces/survey-interface';

@Component({
  imports: [],
  selector: 'app-surveys-list',
  styleUrl: './surveys-list.scss',
  templateUrl: './surveys-list.html',
})
export class SurveysList {
  @Input() surveys: Survey[] = [];
}
