import { describe, expect, it } from 'vitest';
import { isCurrentInterests } from '../validation';

describe('current interests validation', () => {
  it.each([{ value: [] }, { value: [' A ', 'B'] }])('accepts a list of nonblank strings: $value', ({ value }) => {
    expect(isCurrentInterests(value)).toBe(true);
  });

  it.each([null, {}, 'text', [null], [''], ['  '], [42], ['valid', null]].map((value) => ({ value })))('rejects malformed interests: $value', ({ value }) => {
    expect(isCurrentInterests(value)).toBe(false);
  });
});
