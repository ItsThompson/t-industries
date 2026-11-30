import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPinnedProjects } from '.';

const environment = vi.hoisted(() => ({ token: 'test-token' }));
vi.mock('$env/static/private', () => ({
    get GH_PINNED_TOKEN() { return environment.token; },
}));

describe('loadPinnedProjects', () => {
    afterEach(() => { environment.token = 'test-token'; });

    it('uses the private token and the supplied fetch implementation', async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
            data: { user: { pinnedItems: { nodes: [{
                name: 'Example', description: null, url: 'https://github.com/example/project',
                homepageUrl: null, primaryLanguage: null,
            }] } } },
        })));
        expect(await loadPinnedProjects(fetcher)).toEqual([{
            name: 'Example', description: '', githubUrl: 'https://github.com/example/project',
            homepageUrl: '', primaryLanguage: null,
        }]);
        const [url, options] = fetcher.mock.calls[0];
        expect(url).toBe('https://api.github.com/graphql');
        expect(options?.method).toBe('POST');
        expect(options?.headers).toEqual({ Authorization: 'Bearer test-token', 'Content-Type': 'application/json' });
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it('rejects missing credentials before any network request', async () => {
        environment.token = '';
        const fetcher = vi.fn<typeof fetch>();
        await expect(loadPinnedProjects(fetcher)).rejects.toThrow('GH_PINNED_TOKEN is not set.');
        expect(fetcher).not.toHaveBeenCalled();
    });

    it('preserves network errors instead of returning substitute projects', async () => {
        const error = new Error('Network unavailable');
        const fetcher = vi.fn<typeof fetch>().mockRejectedValue(error);
        await expect(loadPinnedProjects(fetcher)).rejects.toBe(error);
        expect(fetcher).toHaveBeenCalledTimes(1);
    });
});
