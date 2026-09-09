import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Button } from '../button/button';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SurveyService } from '../../services/survey.service';

@Component({
  imports: [Button, ReactiveFormsModule],
  selector: 'app-new-survey',
  styleUrl: './new-survey.scss',
  templateUrl: './new-survey.html',
})
export class NewSurvey {
  private surveyService = inject(SurveyService);

  @Output() created = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  submitting = false;

  newForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    category: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    endsAt: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    questions: new FormArray([this.createQuestionControl()]),
  });

  get questions(): FormArray<FormControl<string>> {
    return this.newForm.controls.questions;
  }

  addQuestion(): void {
    this.questions.push(this.createQuestionControl());
  }

  removeQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.newForm.invalid || this.submitting) {
      this.newForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const { title, category, endsAt } = this.newForm.getRawValue();

    try {
      await this.surveyService.create({
        title,
        category,
        endsAt: new Date(endsAt),
        questions: this.questions.getRawValue().map((text) => ({
          id: crypto.randomUUID(),
          text,
          type: 'text' as const,
        })),
      });
      this.created.emit();
    } finally {
      this.submitting = false;
    }
  }

  private createQuestionControl(): FormControl<string> {
    return new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    });
  }
}
