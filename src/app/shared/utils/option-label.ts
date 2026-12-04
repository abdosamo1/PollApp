/** Character code of "A", the first option letter. */
const FIRST_LETTER_CODE = 'A'.charCodeAt(0);

/**
 * Letter label for an option or answer row.
 *
 * @param index - Zero-based position of the option.
 * @returns "A" for 0, "B" for 1, and so on.
 */
export function optionLabel(index: number): string {
  return String.fromCharCode(FIRST_LETTER_CODE + index);
}
