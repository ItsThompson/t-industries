import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCurrentInterests } from '..';
import { RND_API_ENDPOINT } from '$lib/current-interests/constants';

const cacheKey = 'current-interests:v1';
const subscriptions: Array<() => void> = [];

function observe(interests: ReturnType<typeof createCurrentInterests>) {
  const subscriber = vi.fn();
  subscriptions.push(interests.subscribe(subscriber));
  return subscriber;
}

function pendingResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((done) => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  for (const unsubscribe of subscriptions.splice(0)) unsubscribe();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('current interests store', () => {
  it('does not fetch or access storage until subscribed', () => {
    const fetcher = vi.fn<typeof fetch>();
    const readCache = vi.spyOn(Storage.prototype, 'getItem');
    const interests = createCurrentInterests(fetcher);
    interests.retry();
    expect(fetcher).not.toHaveBeenCalled();
    expect(readCache).not.toHaveBeenCalled();
  });

  it('emits loading, then validated interests and saves them', async () => {
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const state = observe(createCurrentInterests(fetcher));
    expect(state).toHaveBeenLastCalledWith({ kind: 'loading' });
    const signal = fetcher.mock.calls[0][1]?.signal;
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(fetcher).toHaveBeenCalledWith(RND_API_ENDPOINT, { signal });
    request.resolve(Response.json([' First ', 'Second']));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: [' First ', 'Second'] }));
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual([' First ', 'Second']);
  });

  it.each([{ items: ['Cached'] }, { items: [] }])('emits cached interests immediately, then replaces them: $items', async ({ items }) => {
    localStorage.setItem(cacheKey, JSON.stringify(items));
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const state = observe(createCurrentInterests(fetcher));
    expect(state).toHaveBeenCalledTimes(1);
    expect(state).toHaveBeenLastCalledWith({ kind: 'success', items });
    expect(fetcher).toHaveBeenCalledTimes(1);
    request.resolve(Response.json(['Fresh']));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Fresh'] }));
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Fresh']);
  });

  it('accepts an empty fresh list and replaces a nonempty cache', async () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Old']));
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json([]));
    const state = observe(createCurrentInterests(fetcher));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: [] }));
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual([]);
  });

  it.each(['network', 'HTTP', 'JSON', 'invalid data'])('preserves cached data when refresh fails: %s', async (failure) => {
    localStorage.setItem(cacheKey, JSON.stringify(['Cached']));
    const fetcher = vi.fn<typeof fetch>(() => {
      if (failure === 'network') return Promise.reject(new Error('offline'));
      if (failure === 'HTTP') return Promise.resolve(new Response('', { status: 503 }));
      if (failure === 'JSON') return Promise.resolve(new Response('{'));
      return Promise.resolve(Response.json(['']));
    });
    const state = observe(createCurrentInterests(fetcher));
    await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(state).toHaveBeenCalledTimes(1);
    expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Cached'] });
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Cached']);
  });

  it('emits error without cached data and retries through loading to success', async () => {
    let available = false;
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>(() => available ? request.promise : Promise.reject(new Error('offline')));
    const interests = createCurrentInterests(fetcher);
    const state = observe(interests);
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'error' }));
    available = true;
    interests.retry();
    expect(state).toHaveBeenLastCalledWith({ kind: 'loading' });
    request.resolve(Response.json(['Recovered']));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Recovered'] }));
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it.each(['{', 'null', '{}', '[42]', '[" "]'])('replaces an invalid cache with fresh data: %s', async (cached) => {
    localStorage.setItem(cacheKey, cached);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(['Fresh']));
    const state = observe(createCurrentInterests(fetcher));
    expect(state).toHaveBeenLastCalledWith({ kind: 'loading' });
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Fresh'] }));
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Fresh']);
  });

  it('still emits fresh data when browser storage access is blocked', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('Blocked'); });
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(['Fresh']));
    const state = observe(createCurrentInterests(fetcher));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Fresh'] }));
  });

  it('still emits fresh data when saving the cache fails', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded'); });
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(['Fresh']));
    const state = observe(createCurrentInterests(fetcher));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Fresh'] }));
    expect(console.warn).toHaveBeenCalled();
  });

  it('shares a request between subscribers of one instance and aborts after the last leaves', () => {
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const interests = createCurrentInterests(fetcher);
    const unsubscribeFirst = interests.subscribe(vi.fn());
    const unsubscribeSecond = interests.subscribe(vi.fn());
    subscriptions.push(unsubscribeFirst, unsubscribeSecond);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const signal = fetcher.mock.calls[0][1]?.signal;
    unsubscribeFirst();
    expect(signal?.aborted).toBe(false);
    unsubscribeSecond();
    expect(signal?.aborted).toBe(true);
    interests.retry();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('keeps separate instances independent', () => {
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const first = createCurrentInterests(fetcher);
    const second = createCurrentInterests(fetcher);
    const unsubscribeFirst = first.subscribe(vi.fn());
    subscriptions.push(unsubscribeFirst);
    observe(second);
    const firstSignal = fetcher.mock.calls[0][1]?.signal;
    const secondSignal = fetcher.mock.calls[1][1]?.signal;
    expect(firstSignal).not.toBe(secondSignal);
    unsubscribeFirst();
    expect(firstSignal?.aborted).toBe(true);
    expect(secondSignal?.aborted).toBe(false);
  });

  it('refreshes again after all subscribers leave and a new subscriber arrives', () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Cached']));
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const interests = createCurrentInterests(fetcher);
    const unsubscribe = interests.subscribe(vi.fn());
    unsubscribe();
    localStorage.setItem(cacheKey, JSON.stringify(['Updated elsewhere']));
    const state = observe(interests);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Updated elsewhere'] });
  });

  it('cancels a superseded request and ignores its late result', async () => {
    const requests = new Map<AbortSignal, ReturnType<typeof pendingResponse>>();
    const fetcher = vi.fn<typeof fetch>((url, options) => {
      if (url !== RND_API_ENDPOINT || !options?.signal) throw new Error('Unexpected request');
      const request = pendingResponse();
      requests.set(options.signal, request);
      return request.promise;
    });
    const interests = createCurrentInterests(fetcher);
    const state = observe(interests);
    const firstSignal = fetcher.mock.calls[0][1]!.signal!;
    interests.retry();
    const latestSignal = fetcher.mock.calls[1][1]!.signal!;
    expect(firstSignal.aborted).toBe(true);
    expect(latestSignal.aborted).toBe(false);
    requests.get(latestSignal)!.resolve(Response.json(['Newest']));
    await vi.waitFor(() => expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Newest'] }));
    const lateResponse = Response.json(['Late']);
    const readLateResponse = vi.spyOn(lateResponse, 'json');
    requests.get(firstSignal)!.resolve(lateResponse);
    await vi.waitFor(() => expect(readLateResponse).toHaveBeenCalled());
    expect(state).toHaveBeenLastCalledWith({ kind: 'success', items: ['Newest'] });
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Newest']);
  });

  it.each([{ cached: null }, { cached: ['Cached'] }])('ignores a result after the last subscriber leaves: $cached', async ({ cached }) => {
    if (cached !== null) localStorage.setItem(cacheKey, JSON.stringify(cached));
    const request = pendingResponse();
    const fetcher = vi.fn<typeof fetch>().mockReturnValue(request.promise);
    const interests = createCurrentInterests(fetcher);
    const state = vi.fn();
    const unsubscribe = interests.subscribe(state);
    unsubscribe();
    const response = Response.json(['Too late']);
    const readResponse = vi.spyOn(response, 'json');
    request.resolve(response);
    await vi.waitFor(() => expect(readResponse).toHaveBeenCalled());
    expect(state).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(cacheKey)).toBe(cached === null ? null : JSON.stringify(cached));
    expect(console.error).not.toHaveBeenCalled();
  });

  it('does not fetch or access browser storage during server rendering', () => {
    const fetcher = vi.fn<typeof fetch>();
    const readCache = vi.spyOn(Storage.prototype, 'getItem');
    vi.stubGlobal('window', undefined);
    const interests = createCurrentInterests(fetcher);
    const state = observe(interests);
    interests.retry();
    expect(state).toHaveBeenLastCalledWith({ kind: 'loading' });
    expect(fetcher).not.toHaveBeenCalled();
    expect(readCache).not.toHaveBeenCalled();
  });
});
