import { CURRENT_INTERESTS_CACHE_KEY } from './constants';

export function cacheCurrentInterests(items: string[]): void {
  try {
    window.localStorage.setItem(CURRENT_INTERESTS_CACHE_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('Failed to cache current interests:', error);
  }
}
