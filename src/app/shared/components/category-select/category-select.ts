import { Component, ElementRef, HostListener, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-category-select',
  standalone: true,
  imports: [],
  styleUrl: './category-select.scss',
  templateUrl: './category-select.html',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CategorySelect), multi: true },
  ],
})
export class CategorySelect implements ControlValueAccessor {
  @Input() options: readonly string[] = [];
  @Input() placeholder = 'Choose category';

  value = '';
  open = false;
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private host: ElementRef<HTMLElement>) {}

  /** Reactive forms: pushes an external value into the control. */
  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  /** Reactive forms: registers the value-change callback. */
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  /** Reactive forms: registers the touched callback. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Reactive forms: reflects the disabled state. */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /** Opens or closes the option panel. */
  toggle(): void {
    if (this.disabled) return;
    this.open = !this.open;
    if (!this.open) this.onTouched();
  }

  /** Selects an option, notifies the form, and closes the panel. */
  select(option: string): void {
    this.value = option;
    this.onChange(option);
    this.onTouched();
    this.open = false;
  }

  /** Closes the panel when a click lands outside the component. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) {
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
