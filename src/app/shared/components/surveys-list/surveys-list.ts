import { Component, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { SURVEY_CATEGORIES } from '../../constants/survey-categories';
import { Survey } from '../../interfaces/survey-interface';
import { endsLabel } from '../../utils/ends-label';
import { CategorySelect } from '../category-select/category-select';

/** Dropdown entry that removes the category filter. */
const ALL_SURVEYS = 'All Surveys';

type SurveyFilter = 'active' | 'past';

@Component({
  imports: [RouterLink, ReactiveFormsModule, CategorySelect],
  selector: 'app-surveys-list',
  styleUrl: './surveys-list.scss',
  templateUrl: './surveys-list.html',
})
export class SurveysList {
  @Input() surveys: Survey[] = [];

  filter: SurveyFilter = 'active';

  readonly categoryOptions: string[] = [ALL_SURVEYS, ...SURVEY_CATEGORIES];
  /** Selected category; '' shows every category. */
  readonly category = new FormControl('', { nonNullable: true });

  readonly endsLabel = endsLabel;

  /**
   * Clears the category filter when "All Surveys" is picked, so no category label stays
   * shown under the dropdown.
   */
  constructor() {
    this.category.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (value === ALL_SURVEYS) this.category.setValue('', { emitEvent: false });
    });
  }

  /**
   * Surveys matching the selected chip and category.
   *
   * @returns The filtered surveys.
   */
  get visibleSurveys(): Survey[] {
    return this.surveys.filter(
      (survey) => this.matchesChip(survey) && this.matchesCategory(survey),
    );
  }

  /**
   * Checks whether a survey's end date has passed.
   *
   * @param survey - The survey to check.
   * @returns `true` once ended; surveys without an end date never end.
   */
  isPast(survey: Survey): boolean {
    return survey.endsInDays !== null && survey.endsInDays < 0;
  }

  /**
   * Checks a survey against the Active/Past chip.
   *
   * @param survey - The survey to check.
   * @returns `true` when it belongs to the selected chip.
   */
  private matchesChip(survey: Survey): boolean {
    const wantsPast = this.filter === 'past';
    return this.isPast(survey) === wantsPast;
  }

  /**
   * Checks a survey against the selected category.
   *
   * @param survey - The survey to check.
   * @returns `true` when no category is selected or the categories match.
   */
  private matchesCategory(survey: Survey): boolean {
    const selected = this.category.value.toLowerCase();
    return !selected || survey.category.toLowerCase() === selected;
  }
}
