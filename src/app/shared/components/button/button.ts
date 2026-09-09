import { Component, EventEmitter, Input, Output } from '@angular/core';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

const VARIANT_ICONS: Partial<Record<ButtonVariant, string>> = {
  primary: '/imgs/add_circle_purple.svg',
  secondary: '/imgs/check.svg',
  tertiary: '/imgs/close.svg'
};

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [],
  styleUrl: './button.scss',
  templateUrl: './button.html',
})
export class Button {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: 'sm' | 'md' = 'md';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled = false;

  @Output() clicked = new EventEmitter<void>();

  /** Icon path for the current variant, or `undefined` if the variant has none. */
  get icon(): string | undefined {
    return VARIANT_ICONS[this.variant];
  }
}
