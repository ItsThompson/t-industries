import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheCurrentInterests, readCachedCurrentInterests } from '../cache';

const cacheKey = 'current-interests:v1';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe('current interests browser cache', () => {
  it('returns null when no list has been cached', () => {
    expect(readCachedCurrentInterests()).toBeNull();
  });

  it.each([{ items: [] }, { items: [' A ', '<b>B</b>'] }])('preserves cached text, order, and empty lists: $items', ({ items }) => {
    cacheCurrentInterests(items);
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(items);
    expect(readCachedCurrentInterests()).toEqual(items);
  });

  it.each(['{', 'null', '{}', '"text"', '[null]', '[42]', '[""]', '["  "]'])('rejects invalid cached data %s', (cached) => {
    localStorage.setItem(cacheKey, cached);
    expect(readCachedCurrentInterests()).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });

  it('returns null when reading storage fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Read blocked'); });
    expect(readCachedCurrentInterests()).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });

  it('reports a failed save without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded'); });
    expect(() => cacheCurrentInterests(['Topic'])).not.toThrow();
    expect(localStorage.getItem(cacheKey)).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });
});
