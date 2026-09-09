import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Button } from '../button/button';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateSurveyInput, SurveyService } from '../../services/survey.service';
import { Question, QuestionOption } from '../../interfaces/question-interface';
import { SURVEY_CATEGORIES } from '../../constants/survey-categories';
import { QuestionEditor } from '../question-editor/question-editor';
import { QuestionForm, createQuestionForm } from '../question-editor/question-form';

/** Raw value of one question sub-form. */
interface RawQuestion {
  text: string;
  allowMultiple: boolean;
  answers: string[];
}

@Component({
  imports: [Button, ReactiveFormsModule, QuestionEditor],
  selector: 'app-new-survey',
  styleUrl: './new-survey.scss',
  templateUrl: './new-survey.html',
})
export class NewSurvey {
  private surveyService = inject(SurveyService);

  @Output() created = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  readonly categories = SURVEY_CATEGORIES;
  submitting = false;
  error = '';

  newForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    description: new FormControl('', { nonNullable: true }),
    endsAt: new FormControl('', { nonNullable: true }),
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

  /** Validates, creates the survey, then resets the form and emits `created`. */
  async onSubmit(): Promise<void> {
    if (this.submitting || !this.ensureValid()) return;
    this.submitting = true;
    this.error = '';
    try {
      await this.surveyService.create(this.toCreateInput());
      this.resetForm();
      this.created.emit();
    } catch (err) {
      this.error = this.toErrorMessage(err);
    } finally {
      this.submitting = false;
    }
  }

  /** Human-readable message for a failed create. */
  private toErrorMessage(err: unknown): string {
    return err instanceof Error ? err.message : 'Could not create the survey.';
  }

  /** Returns `true` when the form is valid; otherwise marks all fields touched. */
  private ensureValid(): boolean {
    if (this.newForm.valid) return true;
    this.newForm.markAllAsTouched();
    return false;
  }

  /** Maps the current form value to the service's create payload. */
  private toCreateInput(): CreateSurveyInput {
    const raw = this.newForm.getRawValue();
    return {
      title: raw.title.trim(),
      category: raw.category,
      description: raw.description.trim() || null,
      endsAt: raw.endsAt ? new Date(raw.endsAt) : null,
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
    this.questions.clear();
    this.questions.push(createQuestionForm());
    this.newForm.reset();
    this.error = '';
  }
}
