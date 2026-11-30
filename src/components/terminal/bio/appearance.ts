import type { PhraseAppearance } from '../../inline-phrase';

export const terminalPhraseAppearance: PhraseAppearance = {
    trigger: ({ accent }) => ({
        classes: 'border-b border-dotted hover:border-solid transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2',
        style: `color:${accent};border-color:${accent};outline-color:${accent}`,
    }),
    card: ({ accent }) => ({
        classes: 'fixed z-50 block w-64 max-w-[calc(100vw-1rem)] text-left pointer-events-none bg-black border p-2',
        style: `border-color:${accent}`,
        labelClasses: 'label-xs block mb-1',
        labelStyle: `color:${accent}`,
        noteClasses: 'block text-xs font-mono text-secondary-100 leading-relaxed',
        hintClasses: 'label-xs block mt-1 text-secondary-200',
    }),
};
