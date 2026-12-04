import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Survey } from '../../interfaces/survey-interface';
import { endsLabel } from '../../utils/ends-label';

/** Number of placeholder cards shown while surveys load. */
const SKELETON_COUNT = 3;

@Component({
  imports: [RouterLink],
  selector: 'app-surveys-ending-soon',
  styleUrl: './surveys-ending-soon.scss',
  templateUrl: './surveys-ending-soon.html',
})
export class SurveysEndingSoon {
  @Input() surveys: Survey[] = [];
  @Input() loading: boolean = false;

  readonly skeletons: number[] = Array.from({ length: SKELETON_COUNT }, (_, i) => i);

  /**
   * Badge text for a survey's remaining days. Only running surveys are shown here,
   * so 0 or less reads "Ends today".
   *
   * @param days - Days until the end date, or `null` without end date.
   * @returns The badge text, or '' without end date.
   */
  endsLabel(days: number | null): string {
    return days !== null && days <= 0 ? 'Ends today' : endsLabel(days);
  }
}
