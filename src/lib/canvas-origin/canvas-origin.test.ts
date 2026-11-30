import { describe, it, expect } from 'vitest';
import { CANVAS_PATH } from '$lib/routes';
import { ORIGIN_PARAM, CANVAS_ORIGIN, canvasHref, withCanvasOrigin } from '.';

describe('canvasHref', () => {
	it('points at the canvas route', () => {
		expect(canvasHref()).toBe(CANVAS_PATH);
		expect(CANVAS_PATH).toBe('/');
	});
});

describe('withCanvasOrigin', () => {
	it('marks a bare path', () => {
		expect(withCanvasOrigin('/terminal/experience')).toBe('/terminal/experience?from=canvas');
	});

	it('keeps a query the destination already carries', () => {
		expect(withCanvasOrigin('/terminal/ethos?highlight=msd')).toBe(
			'/terminal/ethos?highlight=msd&from=canvas'
		);
	});

	it('uses the documented parameter name and value', () => {
		expect(ORIGIN_PARAM).toBe('from');
		expect(CANVAS_ORIGIN).toBe('canvas');
	});
});
