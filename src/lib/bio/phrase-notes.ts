import { base } from '$app/paths';
import { ACCENTS } from '../accents';
import { CITY_COUNT } from '../cities';
import type { BioActionSpec } from './types';

export const BIO_NOTES = {
  amazon: {
    target: 'amazon',
    label: 'Amazon (Veeqo) / Front-End',
    note: 'Sep 2025 to Sep 2026. Cut frontend build times by 82% by designing the monolith-to-microservices migration on a website with 50,000+ sellers.',
    accent: ACCENTS.amazon,
  },
  msd: {
    target: 'msd',
    label: 'MSD / MLOps',
    note: 'Jun to Jul 2024. Deployed a RAG pipeline that cut document processing time by 48%.',
    accent: ACCENTS.msd,
  },
  criisp: {
    target: 'criisp',
    label: 'University of Bath / CRIISP',
    note: 'Aug 2024 to Sep 2025. Cut SEM creation time by 30% for scientists modeling pain perception.',
    accent: ACCENTS.criisp,
  },
  continuousLearning: {
    target: 'continuous-learning',
    label: 'Ethos / Continuous Learning',
    note: 'Standing on the shoulders of giants: read the principle and the evidence behind it.',
    accent: ACCENTS.primary,
  },
} satisfies Record<string, BioActionSpec>;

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
