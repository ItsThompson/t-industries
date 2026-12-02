import type { PhraseAction } from './types';

export interface TriggerDescriptor {
    element: 'a' | 'span' | 'button';
    attributes: { href: string } | { tabindex: number } | { type: 'button'; 'aria-pressed': boolean };
    role: undefined;
}

const REVEAL: TriggerDescriptor = {
    element: 'span',
    attributes: { tabindex: 0 },
    role: undefined,
};

export function triggerFor(action: PhraseAction): TriggerDescriptor {
    switch (action.kind) {
        case 'navigate':
            return { element: 'a', attributes: { href: action.href }, role: undefined };
        case 'describe':
            return REVEAL;
        case 'toggle':
            return {
                element: 'button',
                attributes: { type: 'button', 'aria-pressed': action.pressed },
                role: undefined,
            };
    }
}
