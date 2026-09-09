import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  styleUrl: './modal.scss',
  templateUrl: './modal.html',
})
export class Modal {
  @ViewChild('dialog', { static: true })
  private dialogRef!: ElementRef<HTMLDialogElement>;

  /** Fires whenever the dialog closes — backdrop click, Esc, or close(). */
  @Output() closed = new EventEmitter<void>();

  /** Opens the dialog as a modal overlay. */
  open(): void {
    this.dialogRef.nativeElement.showModal();
  }

  /** Closes the dialog. */
  close(): void {
    this.dialogRef.nativeElement.close();
  }

  /** Native `<dialog>` close handler — re-emits it as `closed`. */
  onNativeClose(): void {
    this.closed.emit();
  }

  /** Closes the dialog when the click landed on the backdrop, not the content. */
  onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialogRef.nativeElement) {
      this.close();
    }
  }
}
