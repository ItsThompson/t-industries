import type { PhraseAction } from '../inline-phrase';

export type BioWorkId = 'amazon' | 'msd' | 'criisp';
export type WorkJump = (id: BioWorkId, trigger: HTMLElement, event: MouseEvent) => void;

export interface BioActions {
    years: PhraseAction;
    places: PhraseAction;
    continuousLearning: PhraseAction;
    work: (id: BioWorkId) => PhraseAction;
}
