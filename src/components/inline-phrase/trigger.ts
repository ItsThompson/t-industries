import type { PhraseAction } from './types';

export interface TriggerDescriptor {
    element: 'a' | 'span';
    attributes: { href: string } | { tabindex: number };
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
    }
}
