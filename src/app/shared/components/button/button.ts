import { Component, EventEmitter, Input, Output } from '@angular/core';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary';
type ButtonSize = 'sm' | 'md';
type ButtonType = 'button' | 'submit';

const VARIANT_ICONS: Partial<Record<ButtonVariant, string>> = {
  primary: './assets/imgs/add-circle-purple.svg',
  secondary: './assets/imgs/check.svg',
  tertiary: './assets/imgs/close.svg',
};

@Component({
  selector: 'app-button',
  styleUrl: './button.scss',
  templateUrl: './button.html',
})
export class Button {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: ButtonType = 'button';
  @Input() disabled: boolean = false;

  @Output() clicked = new EventEmitter<void>();

  /**
   * Icon path for the current variant.
   *
   * @returns The icon URL, or `undefined` if the variant has none.
   */
  get icon(): string | undefined {
    return VARIANT_ICONS[this.variant];
  }
}
