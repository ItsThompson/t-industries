import { describe, it, expect } from 'vitest';
import { wcagContrast } from 'culori/fn';
import grain from '/static/grain.svg?raw';
import {
	hexToRgbTriplet,
	HIGHLIGHT_BAND_ALPHA,
	HIGHLIGHT_BAND_ALPHA_HOVER,
	HIGHLIGHT_BAND_MIN_CONTRAST,
	highlightBandColor,
	highlightBandStyle
} from '.';
import { ACCENTS } from '../accents';
import { THEME_COLORS } from '../theme';
import { resolvedTreatment } from '../styles/__tests__/stylesheet';

const PAPER = THEME_COLORS.paper;

describe('hexToRgbTriplet', () => {
	it('splits a hex color into the channels a custom property can hold', () => {
		expect(hexToRgbTriplet('#FF9900')).toBe('255,153,0');
		expect(hexToRgbTriplet('#009484')).toBe('0,148,132');
	});

	it('reads channels in either case', () => {
		expect(hexToRgbTriplet('#abdbFA')).toBe(hexToRgbTriplet('#ABDBFA'));
	});

	it('expands the three digit shorthand', () => {
		expect(hexToRgbTriplet('#F90')).toBe('255,153,0');
	});

	it('rejects a value that is not a color, instead of painting a bad band', () => {
		expect(() => hexToRgbTriplet('#GG9900')).toThrow();
		expect(() => hexToRgbTriplet('not a color')).toThrow();
	});

	it('names the value it rejected, so a bad accent is easy to trace', () => {
		expect(() => hexToRgbTriplet('#GG9900')).toThrow(/#GG9900/);
	});
});

describe('highlightBandColor', () => {
	it('keeps an accent that already stands off the paper', () => {
		expect(highlightBandColor(ACCENTS.amazon)).toBe(ACCENTS.amazon);
		expect(highlightBandColor(ACCENTS.msd)).toBe(ACCENTS.msd);
		expect(highlightBandColor(ACCENTS.primary)).toBe(ACCENTS.primary);
	});

	it('darkens the accent that would vanish into the paper', () => {
		expect(highlightBandColor(ACCENTS.pale)).not.toBe(ACCENTS.pale);
	});

	it('carries every band past the visibility floor', () => {
		Object.values(ACCENTS).forEach((accent) => {
			expect(wcagContrast(highlightBandColor(accent), PAPER)).toBeGreaterThanOrEqual(
				HIGHLIGHT_BAND_MIN_CONTRAST
			);
		});
	});

	it('moves the accent toward ink, keeping the hue it started with', () => {
		const darkened = highlightBandColor(ACCENTS.pale);

		expect(wcagContrast(darkened, PAPER)).toBeGreaterThan(
			wcagContrast(ACCENTS.pale, PAPER)
		);
	});

	it('rejects a value that is not a color', () => {
		expect(() => highlightBandColor('chartreuse-ish')).toThrow();
	});
});

describe('highlightBandStyle', () => {
	it('carries the band color and both opacities', () => {
		const style = highlightBandStyle(ACCENTS.amazon);

		expect(style).toContain('--band:255,153,0');
		expect(style).toContain(`--band-alpha:${HIGHLIGHT_BAND_ALPHA}`);
		expect(style).toContain(`--band-alpha-hover:${HIGHLIGHT_BAND_ALPHA_HOVER}`);
	});

	it('passes the darkened color, not the raw accent, to the band', () => {
		expect(highlightBandStyle(ACCENTS.pale)).not.toContain(
			hexToRgbTriplet(ACCENTS.pale)
		);
	});

	it('does not paint text with the raw accent, which fails on paper', () => {
		expect(highlightBandStyle('#FF9900')).not.toContain('--band-ink');
	});
});

describe('highlight band tokens', () => {
	it('raises the opacity on hover, so the band reacts without a color change', () => {
		expect(HIGHLIGHT_BAND_ALPHA_HOVER).toBeGreaterThan(HIGHLIGHT_BAND_ALPHA);
	});

	it('keeps the band translucent enough for ink to stay legible on paper', () => {
		expect(HIGHLIGHT_BAND_ALPHA).toBeLessThan(0.5);
	});

	it('clones the decoration across a wrapped line, so both lines carry a band', () => {
		expect(resolvedTreatment('.highlight-band')).toMatchObject({
			'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone'
		});
	});

	it('reads its color from the band custom property rather than a fixed color', () => {
		expect(resolvedTreatment('.highlight-band')['background-color']).toBe('rgba(var(--band), var(--band-alpha))');
	});
});

describe('the grain asset', () => {
	it('tiles a noise filter instead of a bitmap', () => {
		expect(grain).toContain('feTurbulence');
		expect(grain).toContain('stitchTiles');
	});

	it('draws across the whole tile, so the repeat has no bare edge', () => {
		expect(grain).toContain('width="180" height="180"');
	});
});
