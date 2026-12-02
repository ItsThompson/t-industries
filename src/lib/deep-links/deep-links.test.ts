import { describe, it, expect, afterEach, vi } from 'vitest';
import { HIGHLIGHT_PARAM, highlightHref, readHighlightTarget } from '.';

const deployment = vi.hoisted(() => ({ base: '' }));
vi.mock('$app/paths', () => ({
	get base() { return deployment.base; },
}));

afterEach(() => {
	deployment.base = '';
	vi.unstubAllGlobals();
});

describe('highlightHref', () => {
	it('names the target element in the query string', () => {
		expect(highlightHref('/experience', 'amazon')).toBe('/experience?highlight=amazon');
	});

	it('encodes targets that would break the query string', () => {
		expect(highlightHref('/ethos', 'continuous learning')).toBe(
			'/ethos?highlight=continuous%20learning'
		);
	});

	it('uses the documented query parameter name', () => {
		expect(HIGHLIGHT_PARAM).toBe('highlight');
		expect(highlightHref('/ethos', 'x')).toContain(`${HIGHLIGHT_PARAM}=x`);
	});

	it('includes the deployment base before the destination path', () => {
		deployment.base = '/portfolio';

		expect(highlightHref('/ethos', 'continuous-learning')).toBe(
			'/portfolio/ethos?highlight=continuous-learning'
		);
	});
});

describe('readHighlightTarget', () => {
	function pageUrl(search = ''): URL {
		return new URL(`https://thompsontong.dev/ethos${search}`);
	}

	it('reads the target from the page url', () => {
		expect(readHighlightTarget(pageUrl('?highlight=msd'))).toBe('msd');
	});

	it('treats a missing param as no target', () => {
		expect(readHighlightTarget(pageUrl())).toBeNull();
	});

	it('treats a blank param as no target', () => {
		expect(readHighlightTarget(pageUrl('?highlight=%20'))).toBeNull();
	});

	it('ignores unrelated params', () => {
		expect(readHighlightTarget(pageUrl('?utm=email'))).toBeNull();
	});

	it('reads no target outside the browser, where prerendered urls throw', () => {
		vi.stubGlobal('window', undefined);
		const url = pageUrl('?highlight=msd');
		Object.defineProperty(url, 'searchParams', {
			get() {
				throw new Error(
					'Cannot access url.searchParams on a page with prerendering enabled'
				);
			},
		});

		expect(readHighlightTarget(url)).toBeNull();
	});
});
