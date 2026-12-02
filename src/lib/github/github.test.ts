import { describe, it, expect, vi } from 'vitest';
import { fetchPinnedRepos, projectPageUrl } from '.';
import type { PinnedProject } from '.';

function createSuccessBody(
	nodes: Array<{ name: string; url: string; homepageUrl: string | null }>
) {
	return { data: { user: { pinnedItems: { nodes } } } };
}

describe('fetchPinnedRepos', () => {
	it('returns project destinations in pinned order', async () => {
		const mockNodes = [
			{
				name: 'z-last-alphabetically',
				url: 'https://github.com/ItsThompson/z-last-alphabetically',
				homepageUrl: 'https://my-project.dev',
			},
			{
				name: 'a-first-alphabetically',
				url: 'https://github.com/ItsThompson/a-first-alphabetically',
				homepageUrl: null,
			},
		];
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(JSON.stringify(createSuccessBody(mockNodes)))
		);

		const result = await fetchPinnedRepos('valid-token', mockFetch);

		expect(result).toEqual<PinnedProject[]>([
			{
				name: 'z-last-alphabetically',
				githubUrl: 'https://github.com/ItsThompson/z-last-alphabetically',
				homepageUrl: 'https://my-project.dev',
			},
			{
				name: 'a-first-alphabetically',
				githubUrl: 'https://github.com/ItsThompson/a-first-alphabetically',
				homepageUrl: '',
			},
		]);
		expect(result.map(projectPageUrl)).toEqual([
			'https://my-project.dev',
			'https://github.com/ItsThompson/a-first-alphabetically',
		]);
		expect(mockFetch).toHaveBeenCalledWith('https://api.github.com/graphql', {
			method: 'POST',
			headers: {
				Authorization: 'Bearer valid-token',
				'Content-Type': 'application/json',
			},
			body: expect.stringContaining('pinnedItems(first: 6, types: REPOSITORY)'),
		});
	});

	it('returns an empty array when the user has no pinned repos', async () => {
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(JSON.stringify(createSuccessBody([])))
		);

		expect(await fetchPinnedRepos('valid-token', mockFetch)).toEqual([]);
	});

	it('uses the repository destination when the homepage is an empty string', async () => {
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(JSON.stringify(createSuccessBody([{
				name: 'bare-repo',
				url: 'https://github.com/ItsThompson/bare-repo',
				homepageUrl: '',
			}])))
		);

		const [project] = await fetchPinnedRepos('valid-token', mockFetch);

		expect(project.homepageUrl).toBe('');
		expect(projectPageUrl(project)).toBe('https://github.com/ItsThompson/bare-repo');
	});

	it('throws with status code on non-200 response', async () => {
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(JSON.stringify({ message: 'Bad credentials' }), { status: 401 })
		);

		await expect(fetchPinnedRepos('invalid-token', mockFetch)).rejects.toThrow(
			'GitHub API request failed (status 401)'
		);
	});

	it('throws on GraphQL errors in the response body', async () => {
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(JSON.stringify({ errors: [{ message: 'Field "user" not found' }] }))
		);

		await expect(fetchPinnedRepos('valid-token', mockFetch)).rejects.toThrow(
			'GitHub GraphQL errors: Field "user" not found'
		);
	});

	it('throws when response has no data field', async () => {
		const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}'));

		await expect(fetchPinnedRepos('valid-token', mockFetch)).rejects.toThrow(
			'GitHub API returned no data'
		);
	});

	it('preserves network failures', async () => {
		const error = new Error('Network request failed');
		const mockFetch = vi.fn<typeof fetch>().mockRejectedValue(error);

		await expect(fetchPinnedRepos('valid-token', mockFetch)).rejects.toBe(error);
	});
});

function pinnedProject(overrides: Partial<PinnedProject> = {}): PinnedProject {
	return {
		name: 'my-project',
		githubUrl: 'https://github.com/ItsThompson/my-project',
		homepageUrl: '',
		...overrides,
	};
}

describe('projectPageUrl', () => {
	it('opens the homepage when the project publishes one', () => {
		const project = pinnedProject({ homepageUrl: 'https://my-project.dev' });

		expect(projectPageUrl(project)).toBe('https://my-project.dev');
	});

	it('opens the repository when the project has no homepage', () => {
		const project = pinnedProject();

		expect(projectPageUrl(project)).toBe(project.githubUrl);
	});
});
