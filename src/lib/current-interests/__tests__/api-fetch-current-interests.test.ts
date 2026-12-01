import { describe, expect, it, vi } from 'vitest';
import { fetchCurrentInterests } from '../api';
import { RND_API_ENDPOINT } from '$lib/current-interests/constants';

describe('current interest feed boundary', () => {
  it.each([{ items: [] }, { items: [' A ', 'B'] }])('returns the unchanged validated array $items', async ({ items }) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(items));
    const signal = new AbortController().signal;
    await expect(fetchCurrentInterests(fetcher, signal)).resolves.toEqual(items);
    expect(fetcher).toHaveBeenCalledWith(RND_API_ENDPOINT, { signal });
  });

  it.each([null, {}, 'text', [null], [''], ['  '], [42]].map((payload) => ({ payload })))('rejects malformed payload $payload', async ({ payload }) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(payload));
    await expect(fetchCurrentInterests(fetcher, new AbortController().signal)).rejects.toThrow('Invalid current interests');
  });

  it('rejects an HTTP failure before parsing it', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('unavailable', { status: 503 }));
    await expect(fetchCurrentInterests(fetcher, new AbortController().signal)).rejects.toThrow('503');
  });

  it('propagates network errors', async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new Error('offline'));
    await expect(fetchCurrentInterests(fetcher, new AbortController().signal)).rejects.toThrow('offline');
  });

  it('rejects invalid JSON', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{'));
    await expect(fetchCurrentInterests(fetcher, new AbortController().signal)).rejects.toThrow();
  });

  it('rejects a response that arrives after cancellation even if fetch ignores abort', async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => {
      controller.abort();
      return Response.json(['Late']);
    });
    await expect(fetchCurrentInterests(fetcher, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('does not request an already aborted signal', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetcher = vi.fn<typeof fetch>();
    await expect(fetchCurrentInterests(fetcher, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
