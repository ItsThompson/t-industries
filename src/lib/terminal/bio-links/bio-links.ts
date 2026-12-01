import { BIO_NOTES, OLD_SITE_NOTE, PLACES_NOTE } from '../../bio';
import { CITY_COUNT } from '../../cities';
import { highlightHref } from '../../deep-links';
import { terminalPath } from '../../routes';
import type { BioLinkSpec, OldSiteSpec } from './types';

export const BIO_LINKS = {
    amazon: { ...BIO_NOTES.amazon, href: highlightHref(terminalPath('experience'), 'amazon') },
    msd: { ...BIO_NOTES.msd, href: highlightHref(terminalPath('experience'), 'msd') },
    criisp: { ...BIO_NOTES.criisp, href: highlightHref(terminalPath('experience'), 'criisp') },
    continuousLearning: { ...BIO_NOTES.continuousLearning, href: highlightHref(terminalPath('ethos'), 'continuous-learning') },
} satisfies Record<string, BioLinkSpec>;

export const BIO_OLD_SITE_ACTION = {
    ...OLD_SITE_NOTE,
    url: 'https://itsthompson.github.io/personal-website/',
    heading: 'THE FIRST WEBSITE',
} satisfies OldSiteSpec;

export const BIO_PLACES_ACTION = {
    ...PLACES_NOTE,
    note: `${CITY_COUNT} cities across Asia, Europe and North America. Open the map to see them all.`,
};
