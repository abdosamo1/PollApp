import { Component, EventEmitter, Output, inject, viewChild } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { SURVEY_CATEGORIES } from '../../constants/survey-categories';
import { Question, QuestionOption } from '../../interfaces/question-interface';
import { CreateSurveyInput, SurveyService } from '../../services/survey.service';
import { germanDateValidator, parseGermanDate } from '../../validators/german-date';
import { Button } from '../button/button';
import { CategorySelect } from '../category-select/category-select';
import { NoticeOverlay } from '../notice-overlay/notice-overlay';
import { QuestionEditor } from '../question-editor/question-editor';
import { MIN_ANSWERS, QuestionForm, createQuestionForm } from '../question-editor/question-form';

/** Minimum length of a survey name. */
const MIN_TITLE_LENGTH = 3;

/** A survey always keeps at least this many questions. */
const MIN_QUESTIONS = 1;

/** Optional text fields that have a clear (trash) icon. */
type ClearableField = 'title' | 'description' | 'endsAt';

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
  submitting: boolean = false;
  error: string = '';

  newForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(MIN_TITLE_LENGTH)],
    }),
    description: new FormControl('', { nonNullable: true }),
    endsAt: new FormControl('', { nonNullable: true, validators: [germanDateValidator] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    questions: new FormArray<QuestionForm>([createQuestionForm()]),
  });

  /**
   * The questions sub-form array.
   *
   * @returns The question forms.
   */
  get questions(): FormArray<QuestionForm> {
    return this.newForm.controls.questions;
  }

  /**
   * Resets a single text field back to empty.
   *
   * @param name - The field to clear.
   */
  clearField(name: ClearableField): void {
    this.newForm.controls[name].reset('');
  }

  /**
   * Appends a fresh, empty question sub-form.
   */
  addQuestion(): void {
    this.questions.push(createQuestionForm());
  }

  /**
   * Removes a question, always keeping the minimum number of questions.
   *
   * @param index - Position of the question to remove.
   */
  removeQuestion(index: number): void {
    if (this.questions.length > MIN_QUESTIONS) {
      this.questions.removeAt(index);
    }
  }

  /**
   * Validates, creates the survey, then shows the "published" notice.
   */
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

  /**
   * Cancel: empties the form, then tells the parent to close.
   */
  onCancel(): void {
    this.requiredNotice().close();
    this.resetForm();
    this.cancelled.emit();
  }

  /**
   * Human-readable message for a failed create.
   *
   * @param err - The thrown error.
   * @returns The message to show under the form.
   */
  private toErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Could not create the survey.';
  }

  /**
   * Checks the form; when invalid, marks all fields touched and shows the notice.
   *
   * @returns `true` when the form is valid.
   */
  private ensureValid(): boolean {
    if (this.newForm.valid) {
      this.requiredNotice().close();
      return true;
    }
    this.newForm.markAllAsTouched();
    this.requiredNotice().open();
    return false;
  }

  /**
   * Maps the current form value to the service's create payload.
   *
   * @returns The create payload.
   */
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

  /**
   * Builds a Question from one raw question sub-form value.
   *
   * @param raw - Raw value of one question sub-form.
   * @returns The question to store.
   */
  private toQuestion(raw: RawQuestion): Question {
    return {
      id: crypto.randomUUID(),
      text: raw.text.trim(),
      type: raw.allowMultiple ? 'multiple-choice' : 'single-choice',
      options: this.toOptions(raw.answers),
    };
  }

  /**
   * Trims answers, drops blank ones, and wraps each remaining one as an option.
   *
   * @param answers - Raw answer texts.
   * @returns The answer options.
   */
  private toOptions(answers: string[]): QuestionOption[] {
    return answers
      .map((text) => text.trim())
      .filter((text) => text.length > 0)
      .map((text) => ({ id: crypto.randomUUID(), text }));
  }

  /**
   * Clears every field back to the initial single-empty-question state.
   */
  private resetForm(): void {
    // Keep the first question (and its minimum answers) instead of rebuilding them, so the
    // `@for` blocks keep their DOM (rebuilding triggered Angular warning NG0956).
    while (this.questions.length > MIN_QUESTIONS)
      this.questions.removeAt(this.questions.length - 1);
    const answers = this.questions.at(0).controls.answers;
    while (answers.length > MIN_ANSWERS) answers.removeAt(answers.length - 1);
    this.newForm.reset();
    this.error = '';
  }
}
