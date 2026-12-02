import { readable } from 'svelte/store';
import { observeMotionPreference } from './motion-preference';

export const reducedMotion = readable(false, (set) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        set(false);
        return;
    }

    return observeMotionPreference({
        onReduce: () => set(true),
        onAnimate: () => set(false),
    });
});
