import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  styleUrl: './modal.scss',
  templateUrl: './modal.html',
})
export class Modal implements OnDestroy {
  @ViewChild('dialog', { static: true })
  private dialogRef!: ElementRef<HTMLDialogElement>;

  /** Fires whenever the dialog closes — backdrop click, Esc, or close(). */
  @Output() closed = new EventEmitter<void>();

  private previousBodyOverflow = '';

  /** Opens the dialog as a modal overlay and locks background scrolling. */
  open(): void {
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.dialogRef.nativeElement.showModal();
  }

  /** Closes the dialog. */
  close(): void {
    this.dialogRef.nativeElement.close();
  }

  /** Native `<dialog>` close handler — restores scrolling and re-emits as `closed`. */
  onNativeClose(): void {
    document.body.style.overflow = this.previousBodyOverflow;
    this.closed.emit();
  }

  /** Safety net: restore scrolling if the modal is destroyed while open. */
  ngOnDestroy(): void {
    if (this.dialogRef.nativeElement.open) {
      document.body.style.overflow = this.previousBodyOverflow;
    }
  }
}
