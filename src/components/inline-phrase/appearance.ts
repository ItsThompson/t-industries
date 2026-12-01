import { canvasBandStyle } from '$lib/canvas-style';
import type { PhraseAppearance } from './types';

export const lastingPhraseAppearance: PhraseAppearance = {
    trigger: ({ accent, kind }) => ({
        classes: ['canvas-band', kind === 'describe' ? 'cursor-help' : ''].filter(Boolean).join(' '),
        style: canvasBandStyle(accent),
    }),
    card: () => ({
        classes: 'fixed z-50 block w-64 max-w-[calc(100vw-1rem)] text-left pointer-events-none canvas-note-surface border p-3 font-outfit',
        style: undefined,
        labelClasses: 'block mb-1.5 canvas-note-label',
        labelStyle: undefined,
        noteClasses: 'block canvas-note-copy',
        hintClasses: 'block mt-1.5 canvas-note-hint',
    }),
};
