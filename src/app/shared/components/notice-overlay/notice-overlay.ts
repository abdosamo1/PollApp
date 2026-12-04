import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';

/**
 * Small non-modal notice box (e.g. "survey published", "fill in the required fields").
 * The message is passed as content and the parent decides where the box sits;
 * emits `closed` when dismissed.
 */
@Component({
  selector: 'app-notice-overlay',
  styleUrl: './notice-overlay.scss',
  templateUrl: './notice-overlay.html',
})
export class NoticeOverlay {
  @ViewChild('dialog', { static: true })
  private dialogRef!: ElementRef<HTMLDialogElement>;

  /** Fires whenever the notice closes — close button or Esc. */
  @Output() closed = new EventEmitter<void>();

  /** Whether the notice is currently shown. */
  get isOpen(): boolean {
    return this.dialogRef.nativeElement.open;
  }

  /** Shows the notice (non-modal, so it stays where the parent placed it). */
  open(): void {
    if (!this.isOpen) this.dialogRef.nativeElement.show();
  }

  /** Hides the notice. */
  close(): void {
    this.dialogRef.nativeElement.close();
  }

  /** Esc closes only this notice, not a modal it may sit inside. */
  onEscape(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }
}
