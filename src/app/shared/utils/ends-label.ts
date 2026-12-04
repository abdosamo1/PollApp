/**
 * Badge text for the days left until a survey ends.
 *
 * @param days - Days until the end date, negative once ended, `null` without end date.
 * @returns Text such as "Ends in 3 Days", "Ends today", "Ended", or '' without end date.
 */
export function endsLabel(days: number | null): string {
  if (days === null) return '';
  if (days < 0) return 'Ended';
  if (days === 0) return 'Ends today';
  return `Ends in ${days} ${days === 1 ? 'Day' : 'Days'}`;
}
