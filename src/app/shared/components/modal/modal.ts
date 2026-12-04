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
  /** Whether this modal currently holds the body scroll lock. */
  private scrollLocked = false;

  /** Opens the dialog as a modal overlay and locks background scrolling. */
  open(): void {
    if (this.dialogRef.nativeElement.open) return;
    this.lockScroll();
    this.dialogRef.nativeElement.showModal();
  }

  /**
   * Closes the dialog. Scrolling is unlocked right away, because the native `close`
   * event fires a moment later and may never reach us if the page navigates first.
   */
  close(): void {
    this.unlockScroll();
    this.dialogRef.nativeElement.close();
  }

  /** Native `<dialog>` close handler (Esc or close()) — unlocks scrolling and re-emits as `closed`. */
  onNativeClose(): void {
    this.unlockScroll();
    this.closed.emit();
  }

  /** Safety net: never leave the page unscrollable when the modal is destroyed. */
  ngOnDestroy(): void {
    this.unlockScroll();
  }

  private lockScroll(): void {
    if (this.scrollLocked) return;
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.scrollLocked = true;
  }

  private unlockScroll(): void {
    if (!this.scrollLocked) return;
    document.body.style.overflow = this.previousBodyOverflow;
    this.scrollLocked = false;
  }
}
