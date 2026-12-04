import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Survey } from '../../interfaces/survey-interface';

@Component({
  imports: [RouterLink],
  selector: 'app-surveys-ending-soon',
  styleUrl: './surveys-ending-soon.scss',
  templateUrl: './surveys-ending-soon.html',
})
export class SurveysEndingSoon {
  @Input() surveys: Survey[] = [];
  @Input() loading = false;

  readonly skeletons = [0, 1, 2];

  /** Badge text for a survey's remaining days ('' when it has no end date). */
  endsLabel(days: number | null): string {
    if (days === null) return '';
    if (days <= 0) return 'Ends today';
    return `Ends in ${days} ${days === 1 ? 'Day' : 'Days'}`;
  }
}
