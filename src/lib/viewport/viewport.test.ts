import { describe, it, expect } from 'vitest';
import { WIDE_VIEWPORT_MIN_WIDTH_PX } from '.';

describe('viewport', () => {
	it('treats a 1024px viewport as the wide threshold', () => {
		expect(WIDE_VIEWPORT_MIN_WIDTH_PX).toBe(1024);
	});
});
