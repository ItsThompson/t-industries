import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { RndList } from '.';
import { RND_API_ENDPOINT } from '$lib/current-interests/constants';

const cacheKey = 'current-interests:v1';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); localStorage.clear(); });

describe('terminal R&D feed', () => {
  it('uses the shared boundary while preserving terminal bullets and styling', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(['One', 'Two']));
    vi.stubGlobal('fetch', fetcher);
    const view = render(RndList);
    await view.findByText('One');
    const items = view.container.querySelectorAll('li');
    expect(items).toHaveLength(2);
    expect(items[0].textContent?.trim()).toBe('▸One');
    expect(items[0].className).toContain('font-mono');
    expect(fetcher).toHaveBeenCalledWith(RND_API_ENDPOINT, { signal: expect.any(AbortSignal) });
  });

  it('rejects malformed data with the terminal error presentation', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([''])));
    const view = render(RndList);
    await view.findByText('R&D data unavailable.');
    expect(view.container.querySelector('li')).toBeNull();
  });

  it('shows cached interests immediately and updates them after refresh', async () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Cached']));
    let resolve!: (response: Response) => void;
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((done) => { resolve = done; })));
    const view = render(RndList);
    expect(view.getByText('Cached')).toBeTruthy();
    expect(view.queryByText('Loading')).toBeNull();
    resolve(Response.json(['Fresh']));
    await view.findByText('Fresh');
    expect(view.queryByText('Cached')).toBeNull();
    expect(JSON.parse(localStorage.getItem(cacheKey)!)).toEqual(['Fresh']);
  });

  it('keeps cached interests visible when refresh fails', async () => {
    localStorage.setItem(cacheKey, JSON.stringify(['Cached']));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const view = render(RndList);
    await waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(view.getByText('Cached')).toBeTruthy();
    expect(view.queryByText('R&D data unavailable.')).toBeNull();
  });

  it('renders nothing for a successful empty list', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])));
    const view = render(RndList);
    await waitFor(() => expect(view.container.textContent?.trim()).toBe(''));
  });

  it('keeps a cached empty list hidden during refresh', () => {
    localStorage.setItem(cacheKey, JSON.stringify([]));
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)));
    const view = render(RndList);
    expect(view.container.textContent?.trim()).toBe('');
  });

  it('retries a failed load through loading to success', async () => {
    let available = false;
    let resolve!: (response: Response) => void;
    const fetcher = vi.fn<typeof fetch>(() => available
      ? new Promise<Response>((done) => { resolve = done; })
      : Promise.reject(new Error('offline')));
    vi.stubGlobal('fetch', fetcher);
    const view = render(RndList);
    await view.findByText('R&D data unavailable.');
    available = true;
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }));
    expect(view.getByText('Loading')).toBeTruthy();
    expect(view.queryByRole('button', { name: 'Retry' })).toBeNull();
    resolve(Response.json(['Recovered']));
    await view.findByText('Recovered');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('aborts its request when the terminal component leaves', () => {
    const fetcher = vi.fn<typeof fetch>(() => new Promise(() => undefined));
    vi.stubGlobal('fetch', fetcher);
    const view = render(RndList);
    const signal = fetcher.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);
    view.unmount();
    expect(signal?.aborted).toBe(true);
  });
});
