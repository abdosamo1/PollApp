import { Component, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Survey } from '../../interfaces/survey-interface';
import { SURVEY_CATEGORIES } from '../../constants/survey-categories';
import { CategorySelect } from '../category-select/category-select';

/** Dropdown entry that removes the category filter. */
const ALL_SURVEYS = 'All Surveys';

@Component({
  imports: [RouterLink, ReactiveFormsModule, CategorySelect],
  selector: 'app-surveys-list',
  styleUrl: './surveys-list.scss',
  templateUrl: './surveys-list.html',
})
export class SurveysList {
  @Input() surveys: Survey[] = [];

  filter: 'active' | 'past' = 'active';

  readonly categoryOptions = [ALL_SURVEYS, ...SURVEY_CATEGORIES];
  /** Selected category; '' shows every category. */
  readonly category = new FormControl('', { nonNullable: true });

  constructor() {
    // "All Surveys" clears the filter, so no category stays shown under the dropdown.
    this.category.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (value === ALL_SURVEYS) this.category.setValue('', { emitEvent: false });
    });
  }

  /** Surveys matching the selected chip and category; surveys without an end date count as active. */
  get visibleSurveys(): Survey[] {
    const category = this.category.value.toLowerCase();
    return this.surveys.filter(
      (s) =>
        this.isPast(s) === (this.filter === 'past') &&
        (!category || s.category.toLowerCase() === category),
    );
  }

  /** True once a survey's end date has passed. */
  isPast(survey: Survey): boolean {
    return survey.endsInDays !== null && survey.endsInDays < 0;
  }

  /** Badge text for a survey's remaining days ('' when it has no end date). */
  endsLabel(days: number | null): string {
    if (days === null) return '';
    if (days < 0) return 'Ended';
    if (days === 0) return 'Ends today';
    return `Ends in ${days} ${days === 1 ? 'Day' : 'Days'}`;
  }
}
