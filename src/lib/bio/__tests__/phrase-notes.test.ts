import { describe, expect, it } from 'vitest';
import { BIO_NOTES, OLD_SITE_NOTE, PLACES_NOTE } from '..';
import { CITY_COUNT } from '$lib/cities';

describe('shared bio notes', () => {
    it('supplies role notes without terminal navigation or modal settings', () => {
        for (const note of [...Object.values(BIO_NOTES), OLD_SITE_NOTE, PLACES_NOTE]) {
            expect(note.target.length).toBeGreaterThan(0);
            expect(note.label.length).toBeGreaterThan(0);
            expect(note).not.toHaveProperty('href');
            expect(note).not.toHaveProperty('url');
            expect(note).not.toHaveProperty('heading');
        }
        expect(PLACES_NOTE.label).toBe(`Places / ${CITY_COUNT} Cities`);
    });

    it('keeps the lazy screenshot descriptor available to lasting prose', () => {
        expect(OLD_SITE_NOTE.screenshot.staticAssetPathWithDeployBase).toBe('/old-site.png');
        expect(OLD_SITE_NOTE.screenshot.alt).toContain('first site');
        expect(OLD_SITE_NOTE.screenshot.intrinsicPixelWidth).toBe(2048);
        expect(OLD_SITE_NOTE.screenshot.intrinsicPixelHeight).toBe(1610);
    });
});
