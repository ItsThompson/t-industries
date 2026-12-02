import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import RootLayout from './+layout.svelte';
import { THEME_COLORS } from '$lib/theme';
import { declarationsFor } from '$lib/styles/__tests__/stylesheet';

function headHrefs(): string[] {
	return Array.from(document.head.querySelectorAll('link')).map(
		(link) => link.getAttribute('href') ?? ''
	);
}

function stubMotionPreference(matches: boolean): void {
	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockImplementation((query: string) => ({
			matches,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
}

describe('root layout', () => {
	beforeEach(() => {
		stubMotionPreference(false);
		HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
			setTransform: vi.fn(),
			clearRect: vi.fn(),
			globalAlpha: 1
		});
	});

	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('lays visible grain over the paper background', () => {
		const { container } = render(RootLayout);
		const grain = container.querySelector('.mix-blend-multiply') as HTMLElement;

		expect(grain.style.backgroundImage).toContain('/grain.svg');
		expect(Number(grain.style.opacity)).toBe(0.6);
	});

	it('paints the grain first and the ripples next, so both sit behind the text', () => {
		const { container } = render(RootLayout);
		const [first, second] = Array.from(container.children);

		expect(first.className).toContain('mix-blend-multiply');
		expect(second.tagName).toBe('CANVAS');
	});

	it('leaves the ripple canvas in the flow of the DOM, never above the text', () => {
		const { container } = render(RootLayout);
		const canvas = container.querySelector('canvas');

		expect(canvas?.className).toContain('pointer-events-none');
		expect(canvas?.className).not.toMatch(/(^|\s)z-/);
		expect(canvas?.getAttribute('aria-hidden')).toBe('true');
	});

	it('leaves the ripples out when the reader asks for reduced motion', () => {
		stubMotionPreference(true);

		const { container } = render(RootLayout);

		expect(container.querySelector('canvas')).toBeNull();
	});

	it('paints the paper background before hydration and during overscroll', () => {
		render(RootLayout);

		const style = Array.from(document.head.querySelectorAll('style')).map(element => element.textContent).join('\n');

		expect(style).toContain('background-color: var(--paper)');
		expect(declarationsFor(':root')['--paper']).toBe('var(--color-paper)');
		expect(declarationsFor(':root')['--color-paper']).toBe(THEME_COLORS.paper);
	});

	it('loads the Outfit family for every route', () => {
		render(RootLayout);

		expect(headHrefs().some((href) => href.includes('family=Outfit'))).toBe(true);
	});

	it('warms the font connections before the stylesheet asks for them', () => {
		render(RootLayout);

		const preconnects = Array.from(document.head.querySelectorAll('link[rel="preconnect"]'));

		expect(preconnects.length).toBeGreaterThanOrEqual(2);
	});
});
