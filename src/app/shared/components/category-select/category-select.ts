import { Component, ElementRef, HostListener, Input, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-category-select',
  styleUrl: './category-select.scss',
  templateUrl: './category-select.html',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CategorySelect), multi: true },
  ],
})
export class CategorySelect implements ControlValueAccessor {
  @Input() options: readonly string[] = [];
  @Input() placeholder: string = 'Choose category';

  value: string = '';
  open: boolean = false;
  disabled: boolean = false;

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  /**
   * Reactive forms: pushes an external value into the control.
   *
   * @param value - The new value, `null` when reset.
   */
  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  /**
   * Reactive forms: registers the value-change callback.
   *
   * @param fn - Called with the newly selected option.
   */
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  /**
   * Reactive forms: registers the touched callback.
   *
   * @param fn - Called when the control is touched.
   */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /**
   * Reactive forms: reflects the disabled state.
   *
   * @param isDisabled - Whether the control is disabled.
   */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /** Opens or closes the option panel. */
  toggle(): void {
    if (this.disabled) return;
    this.open = !this.open;
    if (!this.open) this.onTouched();
  }

  /**
   * Selects an option, notifies the form, and closes the panel.
   *
   * @param option - The chosen option.
   */
  select(option: string): void {
    this.value = option;
    this.onChange(option);
    this.onTouched();
    this.open = false;
  }

  /**
   * Closes the panel when a click lands outside the component.
   *
   * @param event - The document click.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const clickedOutside = !this.host.nativeElement.contains(event.target as Node);
    if (this.open && clickedOutside) {
      this.open = false;
      this.onTouched();
    }
  }

  /** Closes the panel on Escape. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) this.open = false;
  }
}
