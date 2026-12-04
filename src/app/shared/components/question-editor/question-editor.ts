import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { QuestionForm, createAnswerControl } from './question-form';

@Component({
  selector: 'app-question-editor',
  standalone: true,
  imports: [ReactiveFormsModule],
  styleUrl: './question-editor.scss',
  templateUrl: './question-editor.html',
})
export class QuestionEditor {
  @Input({ required: true }) group!: QuestionForm;
  @Input() index = 0;
  @Input() removable = true;

  @Output() remove = new EventEmitter<void>();

  /** The answers form array of the bound question. */
  get answers() {
    return this.group.controls.answers;
  }

  /** Letter label for an answer row: 0 -> "A", 1 -> "B", ... */
  answerLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  /** True while the question text and every answer field are empty (disables Q1's clear icon). */
  get isEmpty(): boolean {
    const { text, answers } = this.group.getRawValue();
    return !text && answers.every((answer) => !answer);
  }

  /**
   * Delete icon next to the question title. Question 1 can never be removed, so there it
   * only empties the text of every input (question + answers); other questions are removed.
   */
  onDelete(): void {
    if (this.index === 0) {
      this.group.controls.text.setValue('');
      this.answers.controls.forEach((answer) => answer.setValue(''));
      return;
    }
    this.remove.emit();
  }

  /** Appends an empty answer control. */
  addAnswer(): void {
    this.answers.push(createAnswerControl());
  }

  /** Removes the answer at `index`, always keeping at least two. */
  removeAnswer(index: number): void {
    if (this.answers.length > 2) {
      this.answers.removeAt(index);
    }
  }
}
