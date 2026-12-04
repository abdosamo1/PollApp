import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';

import { optionLabel } from '../../utils/option-label';
import { MIN_ANSWERS, QuestionForm, createAnswerControl } from './question-form';

@Component({
  selector: 'app-question-editor',
  imports: [ReactiveFormsModule],
  styleUrl: './question-editor.scss',
  templateUrl: './question-editor.html',
})
export class QuestionEditor {
  @Input({ required: true }) group!: QuestionForm;
  @Input() index: number = 0;
  @Input() removable: boolean = true;

  @Output() remove = new EventEmitter<void>();

  readonly answerLabel = optionLabel;
  readonly minAnswers = MIN_ANSWERS;

  /**
   * The answers form array of the bound question.
   *
   * @returns The answer controls.
   */
  get answers(): FormArray<FormControl<string>> {
    return this.group.controls.answers;
  }

  /**
   * Question 1 can never be removed, only cleared.
   *
   * @returns `true` for the first question.
   */
  get isFirst(): boolean {
    return this.index === 0;
  }

  /**
   * Whether the question text and every answer field are empty (disables Q1's clear icon).
   *
   * @returns `true` while nothing is typed.
   */
  get isEmpty(): boolean {
    const { text, answers } = this.group.getRawValue();
    return !text && answers.every((answer) => !answer);
  }

  /**
   * Delete icon next to the question title: clears Question 1, removes every other question.
   */
  onDelete(): void {
    if (this.isFirst) {
      this.clearTexts();
      return;
    }
    this.remove.emit();
  }

  /**
   * Appends an empty answer control.
   */
  addAnswer(): void {
    this.answers.push(createAnswerControl());
  }

  /**
   * Removes an answer, always keeping the minimum number of answers.
   *
   * @param index - Position of the answer to remove.
   */
  removeAnswer(index: number): void {
    if (this.answers.length > MIN_ANSWERS) {
      this.answers.removeAt(index);
    }
  }

  /**
   * Empties the question text and every answer field.
   */
  private clearTexts(): void {
    this.group.controls.text.setValue('');
    this.answers.controls.forEach((answer) => answer.setValue(''));
  }
}
