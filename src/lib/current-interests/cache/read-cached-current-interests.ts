import { CURRENT_INTERESTS_CACHE_KEY } from './constants';
import { isCurrentInterests } from '../validation';

export function readCachedCurrentInterests(): string[] | null {
  try {
    const cached = window.localStorage.getItem(CURRENT_INTERESTS_CACHE_KEY);
    if (cached === null) return null;
    const items: unknown = JSON.parse(cached);
    if (!isCurrentInterests(items)) throw new Error('Invalid cached current interests');
    return items;
  } catch (error) {
    console.warn('Failed to read cached current interests:', error);
    return null;
  }
}
