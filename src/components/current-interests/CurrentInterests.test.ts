import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { CurrentInterests } from '.';
import { RND_API_ENDPOINT } from '$lib/current-interests/constants';
import { canvasTreatmentFor } from '$lib/styles/__tests__/stylesheet';

const cacheKey = 'current-interests:v1';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); localStorage.clear(); });

describe('canvas current interests', () => {
  it('uses the same exact body type for the introduction and bullets', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(['First topic'])));
    const view = render(CurrentInterests);
    const introduction = await view.findByText('My current interests include:');
    const list = view.getByRole('list');
    for (const element of [introduction, list]) {
      expect(canvasTreatmentFor(element)).toMatchObject({
        'font-size': '1.1875rem', 'font-weight': '300', 'line-height': '1.65',
      });
    }
  });

  it('shows loading, then preserves API text and order as separate bullets', async () => {
    let resolve!: (response: Response) => void;
    const fetcher = vi.fn(() => new Promise<Response>((done) => { resolve = done; }));
    vi.stubGlobal('fetch', fetcher);
    const view = render(CurrentInterests);
    expect(view.getByRole('status').textContent).toBe('Loading current interests…');
    resolve(Response.json(['  First topic  ', '<b>Second topic</b>']));
    await view.findByText('My current interests include:');
    expect(Array.from(view.container.querySelectorAll('li')).map((item) => item.textContent))
      .toEqual(['  First topic  ', '<b>Second topic</b>']);
    expect(view.container.querySelector('b')).toBeNull();
    expect(fetcher).toHaveBeenCalledWith(RND_API_ENDPOINT, { signal: expect.any(AbortSignal) });
  });

  it('saves the first result and refreshes it on the next visit without showing loading', async () => {
    let resolve!: (response: Response) => void;
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(() => new Promise<Response>((done) => { resolve = done; })));
    const firstVisit = render(CurrentInterests);
    resolve(Response.json(['Saved topic']));
    await firstVisit.findByText('Saved topic');
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Saved topic']);
    firstVisit.unmount();

    const nextVisit = render(CurrentInterests);
    expect(nextVisit.getByText('Saved topic')).toBeTruthy();
    expect(nextVisit.queryByRole('status')).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
    resolve(Response.json(['Updated topic']));
    await nextVisit.findByText('Updated topic');
    expect(nextVisit.queryByText('Saved topic')).toBeNull();
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Updated topic']);
  });

  it('keeps a cached empty list hidden while it refreshes', async () => {
    localStorage.setItem(cacheKey, JSON.stringify([]));
    let resolve!: (response: Response) => void;
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((done) => { resolve = done; })));
    const view = render(CurrentInterests);
    expect(view.container.textContent?.trim()).toBe('');
    resolve(Response.json(['New topic']));
    await view.findByText('New topic');
  });

  it('removes cached interests when the refreshed list is empty', async () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Old topic']));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])));
    const view = render(CurrentInterests);
    expect(view.getByText('Old topic')).toBeTruthy();
    await waitFor(() => expect(view.container.textContent?.trim()).toBe(''));
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual([]);
  });

  it.each(['network', 'invalid response'])('keeps cached interests after a refresh failure: %s', async (failure) => {
    localStorage.setItem(cacheKey, JSON.stringify(['Cached topic']));
    const fetcher = vi.fn<typeof fetch>(() => failure === 'network'
      ? Promise.reject(new Error('offline'))
      : Promise.resolve(Response.json([''])));
    vi.stubGlobal('fetch', fetcher);
    const view = render(CurrentInterests);
    await waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(view.getByText('Cached topic')).toBeTruthy();
    expect(view.queryByRole('status')).toBeNull();
    expect(view.queryByRole('button', { name: 'Retry' })).toBeNull();
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Cached topic']);
  });

  it.each(['{', 'null', '{}', '[42]', '[" "]'])('ignores invalid cached data %s', async (cached) => {
    localStorage.setItem(cacheKey, cached);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(['Valid topic'])));
    const view = render(CurrentInterests);
    expect(view.getByRole('status').textContent).toBe('Loading current interests…');
    await view.findByText('Valid topic');
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Valid topic']);
  });

  it('loads normally when browser storage access is blocked', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('Storage blocked'); });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(['Fresh topic'])));
    const view = render(CurrentInterests);
    await view.findByText('Fresh topic');
    expect(view.queryByRole('status')).toBeNull();
  });

  it('displays fresh interests even when the cache cannot be saved', async () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Old topic']));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded'); });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(['Fresh topic'])));
    const view = render(CurrentInterests);
    await view.findByText('Fresh topic');
    expect(view.queryByText('Old topic')).toBeNull();
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Old topic']);
  });

  it('renders nothing for an empty feed', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])));
    const view = render(CurrentInterests);
    await waitFor(() => expect(view.container.textContent?.trim()).toBe(''));
    expect(view.container.querySelector('ul')).toBeNull();
  });

  it('shows failure and retries the same endpoint through loading to success', async () => {
    let available = false;
    let resolve!: (response: Response) => void;
    const fetcher = vi.fn<typeof fetch>(() => available
      ? new Promise<Response>((done) => { resolve = done; })
      : Promise.reject(new Error('offline')));
    vi.stubGlobal('fetch', fetcher);
    const view = render(CurrentInterests);
    await view.findByText('Current interests unavailable.');
    available = true;
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }));
    expect(view.getByRole('status').textContent).toBe('Loading current interests…');
    expect(view.queryByRole('button', { name: 'Retry' })).toBeNull();
    resolve(Response.json(['New topic']));
    await view.findByText('New topic');
    expect(fetcher).toHaveBeenCalledTimes(2);
    for (const [url, options] of fetcher.mock.calls) {
      expect(url).toBe(RND_API_ENDPOINT);
      expect(options?.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it.each([{}, [''], ['   '], [3], ['valid', null]].map((payload) => ({ payload })))('reports malformed data $payload', async ({ payload }) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(payload)));
    const view = render(CurrentInterests);
    await view.findByText('Current interests unavailable.');
    expect(view.queryByText('My current interests include:')).toBeNull();
  });

  it.each([{ cached: null }, { cached: ['Saved topic'] }])('aborts on departure without caching a late result: $cached', async ({ cached }) => {
    if (cached !== null) localStorage.setItem(cacheKey, JSON.stringify(cached));
    let signal: AbortSignal | undefined;
    let resolve!: (response: Response) => void;
    vi.stubGlobal('fetch', vi.fn<typeof fetch>((_url, options) => {
      signal = options?.signal ?? undefined;
      return new Promise<Response>((done) => { resolve = done; });
    }));
    const view = render(CurrentInterests);
    view.unmount();
    expect(signal?.aborted).toBe(true);
    const response = Response.json(['Too late']);
    const readResponse = vi.spyOn(response, 'json');
    resolve(response);
    await waitFor(() => expect(readResponse).toHaveBeenCalled());
    expect(view.container.textContent).toBe('');
    expect(localStorage.getItem(cacheKey)).toBe(cached === null ? null : JSON.stringify(cached));
  });
});
