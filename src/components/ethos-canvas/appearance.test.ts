import { describe, expect, it } from 'vitest';
import { wcagContrast } from 'culori';
import { ETHOS_ITEMS } from '$lib/ethos';
import { THEME_COLORS } from '$lib/theme';
import { ETHOS_APPEARANCE } from './appearance';

describe('ethos sheet appearance', () => {
    it('keys every approved illustration and tint by the shared stable IDs', () => {
        expect(Object.keys(ETHOS_APPEARANCE).sort()).toEqual(ETHOS_ITEMS.map(item => item.id).sort());
        expect(Object.values(ETHOS_APPEARANCE).map(({ illustration, selectedPaper, accent }) => [illustration, selectedPaper, accent])).toEqual([
            ['globe', '#E4EDDB', '#62734F'],
            ['notebook', '#FAF0CF', '#9B7B32'],
            ['target', '#F5DFD5', '#A05F4A']
        ]);
    });

    it('keeps body and small label text above WCAG AA contrast on every sheet background', () => {
        for (const appearance of Object.values(ETHOS_APPEARANCE)) {
            for (const paper of [THEME_COLORS.canvas.raised, appearance.selectedPaper]) {
                expect(wcagContrast(THEME_COLORS.canvas.ink, paper)).toBeGreaterThanOrEqual(4.5);
                expect(wcagContrast(appearance.labelInk, paper)).toBeGreaterThanOrEqual(4.5);
            }
        }
    });
});
