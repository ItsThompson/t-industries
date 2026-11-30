import { isMonthIso } from './is-month-iso';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatMonthIso(monthIso: string): string {
  if (!isMonthIso(monthIso)) {
    throw new Error(`Invalid ISO month: "${monthIso}"`);
  }

  const monthIndex = Number(monthIso.slice(5)) - 1;
  return `${MONTH_NAMES[monthIndex]} ${monthIso.slice(0, 4)}`;
}
