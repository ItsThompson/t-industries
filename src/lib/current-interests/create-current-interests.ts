import { writable } from 'svelte/store';
import { fetchCurrentInterests } from './api';
import { cacheCurrentInterests, readCachedCurrentInterests } from './cache';
import type { CurrentInterestsStore, InterestState } from './types';

export function createCurrentInterests(fetcher: typeof fetch = fetch): CurrentInterestsStore {
  let controller: AbortController | undefined;
  let items: string[] | null = null;

  const store = writable<InterestState>({ kind: 'loading' }, () => {
    if (typeof window === 'undefined') return;
    items = readCachedCurrentInterests();
    store.set(items === null ? { kind: 'loading' } : { kind: 'success', items });
    void load();
    return () => {
      controller?.abort();
      controller = undefined;
    };
  });

  async function load(): Promise<void> {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    if (items === null) store.set({ kind: 'loading' });
    try {
      const fresh = await fetchCurrentInterests(fetcher, request.signal);
      if (request.signal.aborted) return;
      items = fresh;
      cacheCurrentInterests(fresh);
      store.set({ kind: 'success', items: fresh });
    } catch (error) {
      if (request.signal.aborted) return;
      console.error('Failed to fetch current interests:', error);
      if (items === null) store.set({ kind: 'error' });
    }
  }

  return {
    subscribe: store.subscribe,
    retry() {
      if (controller) void load();
    },
  };
}
