import { CANVAS_BAND_CLASSES, canvasBandStyle } from '$lib/canvas-style';
import type { PhraseAppearance } from './types';

export const lastingPhraseAppearance: PhraseAppearance = {
    trigger: ({ accent, kind }) => ({
        classes: [CANVAS_BAND_CLASSES, kind === 'describe' ? 'cursor-help' : ''].filter(Boolean).join(' '),
        style: canvasBandStyle(accent),
    }),
    card: () => ({
        classes: 'fixed z-50 block w-64 max-w-[calc(100vw-1rem)] text-left pointer-events-none bg-canvas-raised border border-canvas-ink/15 rounded-[5px] p-3 font-outfit shadow-[0_10px_28px_rgba(28,25,23,0.13)]',
        style: undefined,
        labelClasses: 'block mb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-canvas-ink',
        labelStyle: undefined,
        noteClasses: 'block text-[13px] font-light leading-normal text-canvas-ink',
        hintClasses: 'block mt-1.5 text-[9px] uppercase tracking-[0.1em] text-canvas-muted',
    }),
};
