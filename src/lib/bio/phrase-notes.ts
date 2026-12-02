import { base } from '$app/paths';
import { ACCENTS } from '../accents';
import { CITY_COUNT } from '../cities';
import type { BioActionSpec } from './types';

export const BIO_NOTES = {
  amazon: {
    target: 'amazon',
    accent: ACCENTS.amazon,
  },
  msd: {
    target: 'msd',
    accent: ACCENTS.msd,
  },
  criisp: {
    target: 'criisp',
    accent: ACCENTS.criisp,
  },
} satisfies Record<string, Pick<BioActionSpec, 'target' | 'accent'>>;

export const OLD_SITE_NOTE = {
  target: 'old-site',
  label: 'Old Site / First Website',
  accent: ACCENTS.secondary100,
  screenshot: {
    staticAssetPathWithDeployBase: `${base}/old-site.png`,
    alt: 'Home page of the first site: a sunset gradient fills the screen, a four item nav bar sits above the name Thompson T. in large serif capitals.',
    intrinsicPixelWidth: 2048,
    intrinsicPixelHeight: 1610,
  },
} satisfies BioActionSpec;

export const PLACES_NOTE = {
  target: 'places',
  label: `Places / ${CITY_COUNT} Cities`,
  accent: ACCENTS.primary,
} satisfies BioActionSpec;
