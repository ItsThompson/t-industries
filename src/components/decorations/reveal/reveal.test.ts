import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TransitionConfig } from 'svelte/transition';
import { objectPop } from '.';

function sample(config: TransitionConfig, progress: number): CSSStyleDeclaration {
    if (!config.css) throw new Error('Expected a CSS transition');
    const element = document.createElement('div');
    element.style.cssText = config.css(progress, 1 - progress);
    return element.style;
}

function scaleAt(config: TransitionConfig, progress: number): number {
    const match = sample(config, progress).transform.match(/scale\(([^)]+)\)/);
    if (!match) throw new Error('Expected a scale transform');
    return Number(match[1]);
}

afterEach(() => vi.unstubAllGlobals());

describe('objectPop', () => {
    it('grows from zero, overshoots, jiggles, and settles at the original tilt', () => {
        const image = document.createElement('img');
        image.style.transform = 'rotate(-5deg)';
        const transition = objectPop(image, 0);

        expect(sample(transition, 0).transform).toContain('rotate(-5deg)');
        expect(scaleAt(transition, 0)).toBeCloseTo(0);
        expect(sample(transition, 0).opacity).toBe('0');
        expect(sample(transition, 0.5).transform).toMatch(/scale\(1\./);
        expect(Number.parseFloat(sample(transition, 0.5).rotate)).not.toBe(0);
        expect(sample(transition, 1).transform).toBe('rotate(-5deg) scale(1)');
        expect(sample(transition, 1).rotate).toBe('0deg');
        expect(sample(transition, 1).opacity).toBe('1');
    });

    it('staggers objects on the same reversible timeline without transition delays', () => {
        const image = document.createElement('img');
        const first = objectPop(image, 0);
        const last = objectPop(image, 4);
        expect(first.duration).toBe(last.duration);
        expect(first.delay).toBeUndefined();
        expect(last.delay).toBeUndefined();
        expect(scaleAt(first, 0.2)).toBeGreaterThan(0);
        expect(scaleAt(last, 0.2)).toBeCloseTo(0);
        expect(scaleAt(last, 1)).toBeCloseTo(1);
        expect(scaleAt(last, 0)).toBeCloseTo(0);
    });

    it('disables dragging while a drawing changes scale', () => {
        const transition = objectPop(document.createElement('img'), 0);
        expect(sample(transition, 0.5).pointerEvents).toBe('none');
    });
});

it('removes pop motion when the visitor prefers reduced motion', () => {
    const query: MediaQueryList = {
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => true,
    };
    vi.stubGlobal('matchMedia', () => query);
    const node = document.createElement('div');
    expect(objectPop(node, 0)).toEqual({ duration: 0 });
});
