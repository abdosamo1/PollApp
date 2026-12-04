import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const GERMAN_DATE = /^(\d{2})\.(\d{2})\.(\d{4})$/;

/** Parses a `DD.MM.YYYY` string into a Date, or `null` if malformed or not a real date. */
export function parseGermanDate(value: string): Date | null {
  const match = GERMAN_DATE.exec(value.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  const isReal =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isReal ? date : null;
}

/** `true` when `date` falls on a calendar day after today. */
function isFuture(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() > today.getTime();
}

/** Validator for an optional end date — must be a real `DD.MM.YYYY` date in the future. */
export const germanDateValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  const date = parseGermanDate(value);
  if (!date) return { dateFormat: true };
  return isFuture(date) ? null : { datePast: true };
};
