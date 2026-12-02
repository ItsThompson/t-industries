import { cubicInOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';
import { prefersReducedMotion } from '$lib/motion-preference';
import { REVEAL_DURATION_MS } from './constants';

export function rowReveal(node: Element): TransitionConfig {
    const style = getComputedStyle(node);
    if (prefersReducedMotion() || style.position === 'absolute') return { duration: 0 };

    const heightPx = Number.parseFloat(style.height);
    const marginTopPx = Number.parseFloat(style.marginTop);

    return {
        duration: REVEAL_DURATION_MS,
        easing: cubicInOut,
        // Keep overflow visible so rotations do not clip at the row's edges.
        css: (progress) => `height: ${heightPx * progress}px; margin-top: ${marginTopPx * progress}px;`,
    };
}
