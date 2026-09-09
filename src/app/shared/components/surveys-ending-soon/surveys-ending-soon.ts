import { Component, Input } from '@angular/core';
import { Survey } from '../../interfaces/survey-interface';

@Component({
  imports: [],
  selector: 'app-surveys-ending-soon',
  styleUrl: './surveys-ending-soon.scss',
  templateUrl: './surveys-ending-soon.html',
})
export class SurveysEndingSoon {
  @Input() surveys: Survey[] = [];
}
