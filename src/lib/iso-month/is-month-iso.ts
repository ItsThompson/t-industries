export function isMonthIso(monthIso: string): boolean {
  return monthIso.length === 7 && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthIso);
}
