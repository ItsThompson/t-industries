import { backOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';
import { prefersReducedMotion } from '$lib/motion-preference';
import { OBJECT_DURATION_MS, REVEAL_DURATION_MS, STAGGER_MS } from './constants';

export function objectPop(node: Element, index: number): TransitionConfig {
    if (prefersReducedMotion()) return { duration: 0 };

    const transform = getComputedStyle(node).transform;
    const restingTransform = transform === 'none' ? '' : transform;

    return {
        duration: REVEAL_DURATION_MS,
        css: (progress) => {
            // Put the stagger on the shared timeline so reversing adds no new delay.
            const local = Math.max(0, Math.min(1,
                (progress * REVEAL_DURATION_MS - index * STAGGER_MS) / OBJECT_DURATION_MS,
            ));
            const jiggleDegrees = Math.sin(local * Math.PI * 4) * (1 - local) * 9;
            return `transform: ${restingTransform} scale(${backOut(local)});
                rotate: ${jiggleDegrees}deg;
                opacity: ${Math.min(local * 5, 1)};
                pointer-events: none;`;
        },
    };
}
