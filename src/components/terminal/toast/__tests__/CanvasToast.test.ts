import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import tape from '/static/tape.svg?raw';
import { THEME_COLORS } from '$lib/theme';
import { canvasTreatmentFor } from '$lib/styles/__tests__/stylesheet';
import CanvasToast from '../CanvasToast.svelte';

function renderToast() {
	const dismissals: number[] = [];
	const result = render(CanvasToast, {
		props: {
			onDismiss: () => {
				dismissals.push(1);
			}
		}
	});

	return { ...result, dismissals: () => dismissals.length };
}

function actionOf(container: HTMLElement): HTMLAnchorElement {
	const action = Array.from(container.querySelectorAll('a')).find((link) =>
		link.textContent?.includes('RETURN TO CANVAS')
	);
	if (!action) throw new Error('toast rendered without its action');
	return action;
}

describe('CanvasToast', () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it('names the terminal as the place the reader now is', () => {
		const { container } = renderToast();

		expect(container.textContent).toContain('YOU ARE IN THE TERMINAL.');
	});

	it('keeps canvas labels, links, and focus treatments on terminal routes', () => {
		const { container, getByRole } = renderToast();
		const label = container.querySelector('p')!;
		expect(canvasTreatmentFor(label)).toMatchObject({
			'font-size': '10px', 'font-weight': '600', 'letter-spacing': '0.14em',
			color: THEME_COLORS.canvas.muted,
		});
		expect(canvasTreatmentFor(actionOf(container))).toMatchObject({
			'font-size': '0.9375rem', 'font-weight': '500', 'border-bottom-width': '2px',
		});
		expect(canvasTreatmentFor(actionOf(container), ':focus-visible')).toMatchObject({
			'outline-width': '1px', 'outline-offset': '4px', 'outline-color': THEME_COLORS.canvas.ink,
		});
		expect(canvasTreatmentFor(getByRole('button', { name: 'Dismiss notice' }), ':focus-visible')).toMatchObject({
			'outline-width': '1px', 'outline-offset': '2px', 'outline-color': THEME_COLORS.canvas.ink,
		});
	});

	it('offers one click back to the canvas', () => {
		const { container } = renderToast();

		expect(actionOf(container).getAttribute('href')).toBe('/');
	});

	it('dismisses when the reader takes the way back', async () => {
		const { container, dismissals } = renderToast();
		const action = actionOf(container);
		// Keeps jsdom from attempting the document navigation it does not implement.
		action.addEventListener('click', (event) => event.preventDefault());

		await fireEvent.click(action);

		expect(dismissals()).toBe(1);
	});

	it('dismisses on the cross, which is named for screen readers', async () => {
		const { container, dismissals } = renderToast();
		const close = container.querySelector('[aria-label="Dismiss notice"]') as HTMLElement;

		await fireEvent.click(close);

		expect(dismissals()).toBe(1);
	});

	it('reads as canvas rather than terminal chrome', () => {
		const { container } = renderToast();
		const card = container.firstElementChild as HTMLElement;

		expect(card.className).toContain('bg-canvas-base');
		expect(card.className).toContain('text-canvas-ink');
		expect(card.className).toContain('font-outfit');
	});

	it('is taped on and tilted, so it looks placed rather than docked', () => {
		const { container } = renderToast();
		const card = container.firstElementChild as HTMLElement;
		const strip = card.querySelector('img');

		expect(card.className).toContain('md:-rotate-1');
		expect(strip?.getAttribute('src')).toBe('/tape.svg');
		expect(strip?.getAttribute('aria-hidden')).toBe('true');
	});

	it('keeps the tape out of the component, so the shape lives with the other assets', () => {
		const { container } = renderToast();

		expect(container.querySelector('svg')).toBeNull();
	});

	it('loads the canvas typeface on the routes that do not carry it', () => {
		renderToast();

		const hrefs = Array.from(document.head.querySelectorAll('link')).map((link) =>
			link.getAttribute('href')
		);

		expect(hrefs.some((href) => href?.includes('family=Outfit'))).toBe(true);
	});
});

describe('the tape asset', () => {
	it('paints the tape in the raised canvas tone the theme declares', () => {
		expect(tape.toUpperCase()).toContain(`FILL="${THEME_COLORS.canvas.raised.toUpperCase()}"`);
	});

	it('stays translucent, so the card shows through the strip', () => {
		expect(tape).toContain('fill-opacity="0.65"');
	});
});
