import { describe, expect, it } from 'vitest';
import { BIO_NOTES, OLD_SITE_NOTE, PLACES_NOTE } from '..';
import { ACCENTS } from '$lib/accents';
import { CITY_COUNT } from '$lib/cities';

describe('shared bio notes', () => {
    it('supplies each work target and its accent', () => {
        expect(BIO_NOTES).toEqual({
            amazon: { target: 'amazon', accent: ACCENTS.amazon },
            msd: { target: 'msd', accent: ACCENTS.msd },
            criisp: { target: 'criisp', accent: ACCENTS.criisp },
        });
    });

    it('supplies the labels and targets for the screenshot and places cards', () => {
        expect(OLD_SITE_NOTE.target).toBe('old-site');
        expect(OLD_SITE_NOTE.label).toBe('Old Site / First Website');
        expect(PLACES_NOTE.target).toBe('places');
        expect(PLACES_NOTE.label).toBe(`Places / ${CITY_COUNT} Cities`);
    });

    it('keeps the lazy screenshot descriptor available to biography phrases', () => {
        expect(OLD_SITE_NOTE.screenshot.staticAssetPathWithDeployBase).toBe('/old-site.png');
        expect(OLD_SITE_NOTE.screenshot.alt).toContain('first site');
        expect(OLD_SITE_NOTE.screenshot.intrinsicPixelWidth).toBe(2048);
        expect(OLD_SITE_NOTE.screenshot.intrinsicPixelHeight).toBe(1610);
    });
});
