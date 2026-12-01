import { describe, it, expect } from 'vitest';
import { lastingPhraseAppearance } from '..';
import { terminalPhraseAppearance } from '../../terminal/bio/appearance';
import type { PhraseKind } from '..';
import { canvasTreatmentFor } from '$lib/styles/__tests__/stylesheet';
import { THEME_COLORS } from '$lib/theme';

const ACCENT = '#FF6363';

const APPEARANCES = [terminalPhraseAppearance, lastingPhraseAppearance];
const KINDS: PhraseKind[] = ['navigate', 'activate', 'describe'];

function terminal(kind: PhraseKind = 'navigate') {
    return terminalPhraseAppearance.trigger({ accent: ACCENT, kind });
}

function canvas(kind: PhraseKind = 'navigate') {
    return lastingPhraseAppearance.trigger({ accent: ACCENT, kind });
}

describe('triggerAppearanceFor', () => {
    it('returns every style for each mode, so the component never branches itself', () => {
        for (const strategy of APPEARANCES) {
            for (const kind of KINDS) {
                const appearance = strategy.trigger({ accent: ACCENT, kind });

                expect(appearance.classes.length).toBeGreaterThan(0);
                expect(appearance.style.length).toBeGreaterThan(0);
            }
        }
    });

    it('underlines the terminal trigger in the accent instead of painting a band', () => {
        const appearance = terminal();

        expect(appearance.classes).toContain('border-dotted');
        expect(appearance.classes).not.toContain('rgba(var(--band)');
        expect(appearance.style).toBe(
            `color:${ACCENT};border-color:${ACCENT};outline-color:${ACCENT}`
        );
    });

    it('offers no help cursor in the terminal mode, because every phrase does something', () => {
        for (const kind of KINDS) {
            expect(terminal(kind).classes).not.toContain('cursor-help');
        }
    });

    it('clones a band behind the canvas words across wrapped lines', () => {
        const appearance = canvas();

        expect(canvasTreatmentFor(appearance.classes)).toMatchObject({
            'background-color': 'rgba(var(--band), var(--band-alpha))',
            'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone',
        });
        expect(appearance.classes).not.toContain('border-dotted');
    });

    it('takes the canvas band color from the accent, without painting the glyphs', () => {
        const appearance = canvas();

        expect(appearance.style).toContain('--band:');
        expect(appearance.style).not.toContain('color:');
    });

    it('outlines canvas focus in ink, because a light accent is invisible on canvas', () => {
        expect(canvasTreatmentFor(canvas().classes, ':focus-visible')['outline-color']).toBe(THEME_COLORS.canvas.ink);
    });

    it('gives only the reveal-only phrase the help cursor', () => {
        expect(canvas('describe').classes).toContain('cursor-help');
        expect(canvas('navigate').classes).not.toContain('cursor-help');
        expect(canvas('activate').classes).not.toContain('cursor-help');
    });

    it('leaves no gap where the help cursor would go', () => {
        for (const kind of KINDS) {
            expect(canvas(kind).classes).toBe(canvas(kind).classes.trim());
            expect(canvas(kind).classes).not.toContain('  ');
        }
    });
});

describe('cardAppearanceFor', () => {
    function terminalCard() {
        return terminalPhraseAppearance.card({ accent: ACCENT });
    }

    function canvasCard() {
        return lastingPhraseAppearance.card({ accent: ACCENT });
    }

    it('returns every style for each mode', () => {
        for (const strategy of APPEARANCES) {
            const appearance = strategy.card({ accent: ACCENT });

            expect(appearance.classes.length).toBeGreaterThan(0);
            expect(appearance.labelClasses.length).toBeGreaterThan(0);
            expect(appearance.noteClasses.length).toBeGreaterThan(0);
            expect(appearance.hintClasses.length).toBeGreaterThan(0);
        }
    });

    it('leaves the open state to the caller', () => {
        for (const strategy of APPEARANCES) {
            const appearance = strategy.card({ accent: ACCENT });

            expect(appearance.classes).not.toContain('visible');
        }
    });

    it('draws the terminal card on black, edged in the accent', () => {
        const appearance = terminalCard();

        expect(appearance.classes).toContain('bg-black');
        expect(appearance.classes).not.toContain('bg-canvas-raised');
        expect(appearance.style).toBe(`border-color:${ACCENT}`);
        expect(appearance.labelStyle).toBe(`color:${ACCENT}`);
    });

    it('sets the terminal label, note, and hint in the terminal type scale', () => {
        const appearance = terminalCard();

        expect(appearance.labelClasses).toContain('label-xs');
        expect(appearance.noteClasses).toContain('font-mono');
        expect(appearance.hintClasses).toContain('text-secondary-200');
    });

    it('draws the canvas card raised, with no accent edge', () => {
        const appearance = canvasCard();

        expect(canvasTreatmentFor(appearance.classes)['background-color']).toBe(THEME_COLORS.canvas.raised);
        expect(appearance.classes).not.toContain('bg-black');
        expect(appearance.style).toBeUndefined();
    });

    it('labels the canvas card in ink, so the accent never carries text', () => {
        const appearance = canvasCard();

        expect(canvasTreatmentFor(appearance.labelClasses).color).toBe(THEME_COLORS.canvas.ink);
        expect(canvasTreatmentFor(appearance.noteClasses).color).toBe(THEME_COLORS.canvas.ink);
        expect(canvasTreatmentFor(appearance.hintClasses).color).toBe(THEME_COLORS.canvas.muted);
        expect(appearance.labelStyle).toBeUndefined();
    });
});
