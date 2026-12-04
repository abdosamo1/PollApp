import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';

/** Every question needs at least this many answers. */
export const MIN_ANSWERS = 2;

/** Minimum length of a question text. */
export const MIN_QUESTION_LENGTH = 3;

export type QuestionForm = FormGroup<{
  text: FormControl<string>;
  allowMultiple: FormControl<boolean>;
  answers: FormArray<FormControl<string>>;
}>;

/**
 * Creates a required, non-nullable text control for one answer option.
 *
 * @returns An empty answer control.
 */
export function createAnswerControl(): FormControl<string> {
  return new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
}

/**
 * Creates the minimum set of empty answer controls.
 *
 * @returns `MIN_ANSWERS` empty answer controls.
 */
function createMinAnswers(): FormControl<string>[] {
  return Array.from({ length: MIN_ANSWERS }, () => createAnswerControl());
}

/**
 * Creates a question sub-form: a required text, a "multiple" flag, and the minimum answers.
 *
 * @returns An empty question form.
 */
export function createQuestionForm(): QuestionForm {
  return new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(MIN_QUESTION_LENGTH)],
    }),
    allowMultiple: new FormControl(false, { nonNullable: true }),
    answers: new FormArray(createMinAnswers(), Validators.minLength(MIN_ANSWERS)),
  });
}
