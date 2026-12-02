import { base } from '$app/paths';
import { BIO_NOTES, OLD_SITE_NOTE, PLACES_NOTE } from '$lib/bio';
import { citiesNote } from '$lib/cities';
import { experienceAnchorId } from '$lib/experiences';
import { CANVAS_PLACES_PATH } from '$lib/routes';
import type { BioActions, WorkJump } from './types';

export function createBioActions(jumpToWork?: WorkJump): BioActions {
    return {
        years: {
            kind: 'describe',
            target: OLD_SITE_NOTE.target,
            accent: OLD_SITE_NOTE.accent,
            card: { label: OLD_SITE_NOTE.label, media: OLD_SITE_NOTE.screenshot },
        },
        places: {
            kind: 'navigate',
            target: PLACES_NOTE.target,
            accent: PLACES_NOTE.accent,
            href: `${base}${CANVAS_PLACES_PATH}`,
            card: { label: PLACES_NOTE.label, note: citiesNote() },
        },
        // The work entries already show their dates and highlights.
        work: (id) => ({
            kind: 'navigate',
            target: BIO_NOTES[id].target,
            accent: BIO_NOTES[id].accent,
            href: `#${experienceAnchorId(id)}`,
            onActivate: jumpToWork
                ? (event, trigger) => jumpToWork(id, trigger, event)
                : undefined,
        }),
    };
}
