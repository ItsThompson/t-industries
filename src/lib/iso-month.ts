const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function isMonthIso(monthIso: string): boolean {
  return monthIso.length === 7 && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthIso);
}

export function formatMonthIso(monthIso: string): string {
  if (!isMonthIso(monthIso)) {
    throw new Error(`Invalid ISO month: "${monthIso}"`);
  }

  const monthIndex = Number(monthIso.slice(5)) - 1;
  return `${MONTH_NAMES[monthIndex]} ${monthIso.slice(0, 4)}`;
}
