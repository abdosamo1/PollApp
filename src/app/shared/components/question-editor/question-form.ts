import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';

export type QuestionForm = FormGroup<{
  text: FormControl<string>;
  allowMultiple: FormControl<boolean>;
  answers: FormArray<FormControl<string>>;
}>;

/** Creates a required, non-nullable text control for one answer option. */
export function createAnswerControl(): FormControl<string> {
  return new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
}

/** Creates a question sub-form: a required text, a "multiple" flag, and two answers. */
export function createQuestionForm(): QuestionForm {
  return new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    allowMultiple: new FormControl(false, { nonNullable: true }),
    answers: new FormArray([createAnswerControl(), createAnswerControl()], Validators.minLength(2)),
  });
}
