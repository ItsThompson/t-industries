import { BIO_LINKS, BIO_OLD_SITE_ACTION, BIO_PLACES_ACTION } from '$lib/terminal/bio-links';
import type { BioActions } from '../../bio';
import type { BioModalHandlers } from './types';

export function createTerminalBioActions({ openMap, openOldSite }: BioModalHandlers): BioActions {
    return {
        years: {
            kind: 'activate',
            target: BIO_OLD_SITE_ACTION.target,
            accent: BIO_OLD_SITE_ACTION.accent,
            card: { label: BIO_OLD_SITE_ACTION.label, hint: 'CLICK TO OPEN', media: BIO_OLD_SITE_ACTION.screenshot },
            onActivate: openOldSite,
        },
        places: {
            kind: 'activate',
            target: BIO_PLACES_ACTION.target,
            accent: BIO_PLACES_ACTION.accent,
            card: { label: BIO_PLACES_ACTION.label, note: BIO_PLACES_ACTION.note, hint: 'CLICK TO OPEN MAP' },
            onActivate: openMap,
        },
        continuousLearning: {
            kind: 'navigate',
            target: BIO_LINKS.continuousLearning.target,
            accent: BIO_LINKS.continuousLearning.accent,
            href: BIO_LINKS.continuousLearning.href,
            card: { label: BIO_LINKS.continuousLearning.label, note: BIO_LINKS.continuousLearning.note, hint: 'CLICK TO OPEN' },
        },
        work: (id) => ({
            kind: 'navigate',
            target: BIO_LINKS[id].target,
            accent: BIO_LINKS[id].accent,
            href: BIO_LINKS[id].href,
            card: { label: BIO_LINKS[id].label, note: BIO_LINKS[id].note, hint: 'CLICK TO OPEN' },
        }),
    };
}
