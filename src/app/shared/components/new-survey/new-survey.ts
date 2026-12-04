import { Component, EventEmitter, Output, inject, viewChild } from '@angular/core';
import { Button } from '../button/button';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateSurveyInput, SurveyService } from '../../services/survey.service';
import { Question, QuestionOption } from '../../interfaces/question-interface';
import { SURVEY_CATEGORIES } from '../../constants/survey-categories';
import { QuestionEditor } from '../question-editor/question-editor';
import { QuestionForm, createQuestionForm } from '../question-editor/question-form';
import { germanDateValidator, parseGermanDate } from '../../validators/german-date';
import { CategorySelect } from '../category-select/category-select';
import { NoticeOverlay } from '../notice-overlay/notice-overlay';

/** Raw value of one question sub-form. */
interface RawQuestion {
  text: string;
  allowMultiple: boolean;
  answers: string[];
}

@Component({
  imports: [Button, ReactiveFormsModule, QuestionEditor, CategorySelect, NoticeOverlay],
  selector: 'app-new-survey',
  styleUrl: './new-survey.scss',
  templateUrl: './new-survey.html',
})
export class NewSurvey {
  private surveyService = inject(SurveyService);
  private requiredNotice = viewChild.required<NoticeOverlay>('requiredNotice');
  private publishedNotice = viewChild.required<NoticeOverlay>('publishedNotice');

  /** Id of the survey just stored, while its "published" notice is shown. */
  publishedId: number | null = null;

  /** Emits the id of the newly stored survey. */
  @Output() created = new EventEmitter<number>();
  @Output() cancelled = new EventEmitter<void>();

  readonly categories = SURVEY_CATEGORIES;
  submitting = false;
  error = '';

  newForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    description: new FormControl('', { nonNullable: true }),
    endsAt: new FormControl('', { nonNullable: true, validators: [germanDateValidator] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    questions: new FormArray<QuestionForm>([createQuestionForm()]),
  });

  /** The questions sub-form array. */
  get questions(): FormArray<QuestionForm> {
    return this.newForm.controls.questions;
  }

  /** Resets a single optional text field back to empty. */
  clearField(name: 'title' | 'description' | 'endsAt'): void {
    this.newForm.controls[name].reset('');
  }

  /** Appends a fresh, empty question sub-form. */
  addQuestion(): void {
    this.questions.push(createQuestionForm());
  }

  /** Removes the question at `index`, always keeping at least one. */
  removeQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }

  /** Validates, creates the survey, then shows the "published" notice. */
  async onSubmit(): Promise<void> {
    if (this.submitting || this.publishedId !== null || !this.ensureValid()) return;
    this.submitting = true;
    this.error = '';
    try {
      const survey = await this.surveyService.create(this.toCreateInput());
      this.publishedId = survey.id;
      this.publishedNotice().open();
    } catch (err) {
      this.error = this.toErrorMessage(err);
    } finally {
      this.submitting = false;
    }
  }

  /**
   * After a publish, resets the form and emits `created` with the new id.
   * Called when the "published" notice closes, and also when the surrounding modal closes
   * (e.g. Esc) so the user still lands on the new survey. Does nothing without a pending publish.
   */
  onPublishedClosed(): void {
    const id = this.publishedId;
    if (id === null) return;
    this.publishedId = null;
    this.publishedNotice().close();
    this.created.emit(id);
    this.resetForm();
  }

  /** Cancel: empties the form, then tells the parent to close. */
  onCancel(): void {
    this.requiredNotice().close();
    this.resetForm();
    this.cancelled.emit();
  }

  /** Human-readable message for a failed create. */
  private toErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Could not create the survey.';
  }

  /** Returns `true` when the form is valid; otherwise marks all fields touched and shows the notice. */
  private ensureValid(): boolean {
    if (this.newForm.valid) {
      this.requiredNotice().close();
      return true;
    }
    this.newForm.markAllAsTouched();
    this.requiredNotice().open();
    return false;
  }

  /** Maps the current form value to the service's create payload. */
  private toCreateInput(): CreateSurveyInput {
    const raw = this.newForm.getRawValue();
    return {
      title: raw.title.trim(),
      category: raw.category,
      description: raw.description.trim() || null,
      endsAt: raw.endsAt ? parseGermanDate(raw.endsAt) : null,
      questions: raw.questions.map((q) => this.toQuestion(q)),
    };
  }

  /** Builds a Question from one raw question sub-form value. */
  private toQuestion(raw: RawQuestion): Question {
    return {
      id: crypto.randomUUID(),
      text: raw.text.trim(),
      type: raw.allowMultiple ? 'multiple-choice' : 'single-choice',
      options: this.toOptions(raw.answers),
    };
  }

  /** Trims answers, drops blank ones, and wraps each remaining one as an option. */
  private toOptions(answers: string[]): QuestionOption[] {
    return answers
      .map((text) => text.trim())
      .filter((text) => text.length > 0)
      .map((text) => ({ id: crypto.randomUUID(), text }));
  }

  /** Clears every field back to the initial single-empty-question state. */
  private resetForm(): void {
    // Keep the first question (and its first two answers) instead of rebuilding them, so the
    // `@for` blocks keep their DOM (rebuilding triggered Angular warning NG0956).
    while (this.questions.length > 1) this.questions.removeAt(this.questions.length - 1);
    const answers = this.questions.at(0).controls.answers;
    while (answers.length > 2) answers.removeAt(answers.length - 1);
    this.newForm.reset();
    this.error = '';
  }
}
