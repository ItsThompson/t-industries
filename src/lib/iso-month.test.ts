import { describe, expect, it } from 'vitest';
import { formatMonthIso, isMonthIso } from './iso-month';

describe('ISO month display dates', () => {
  it.each([
    ['2025-01', 'Jan 2025'],
    ['2025-02', 'Feb 2025'],
    ['2025-03', 'Mar 2025'],
    ['2025-04', 'Apr 2025'],
    ['2025-05', 'May 2025'],
    ['2025-06', 'Jun 2025'],
    ['2025-07', 'Jul 2025'],
    ['2025-08', 'Aug 2025'],
    ['2025-09', 'Sep 2025'],
    ['2025-10', 'Oct 2025'],
    ['2025-11', 'Nov 2025'],
    ['2025-12', 'Dec 2025'],
  ])('formats %s as %s', (monthIso, expected) => {
    expect(isMonthIso(monthIso)).toBe(true);
    expect(formatMonthIso(monthIso)).toBe(expected);
  });

  it.each([
    '', '2025-00', '2025-13', '2025-1', '25-01',
    'Sep 2025', '2025-01-01', ' 2025-01', '2025-01 ', '2025-01\n',
  ])('rejects invalid ISO month %j', (monthIso) => {
    expect(isMonthIso(monthIso)).toBe(false);
    expect(() => formatMonthIso(monthIso)).toThrow('Invalid ISO month');
  });
});
