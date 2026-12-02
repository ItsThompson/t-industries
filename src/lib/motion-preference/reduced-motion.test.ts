import { afterEach, describe, expect, it, vi } from 'vitest';
import { reducedMotion } from '.';

function mockMediaQuery(initialMatches: boolean) {
    let matches = initialMatches;
    const query: MediaQueryList = {
        get matches() { return matches; },
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
    };
    vi.stubGlobal('matchMedia', () => query);

    return {
        query,
        setMatches(value: boolean) {
            matches = value;
            const listener = vi.mocked(query.addEventListener).mock.calls[0]?.[1];
            if (typeof listener !== 'function') throw new Error('Expected a media query listener');
            listener(Object.assign(new Event('change'), { matches, media: query.media }));
        },
    };
}

afterEach(() => vi.unstubAllGlobals());

describe('reducedMotion', () => {
    it.each([false, true])('reads the current preference on subscription: %s', (matches) => {
        mockMediaQuery(matches);
        const values: boolean[] = [];
        const unsubscribe = reducedMotion.subscribe(value => values.push(value));
        unsubscribe();
        expect(values).toEqual([matches]);
    });

    it('reports preference changes in both directions', () => {
        const media = mockMediaQuery(false);
        const values: boolean[] = [];
        const unsubscribe = reducedMotion.subscribe(value => values.push(value));
        media.setMatches(true);
        media.setMatches(false);
        unsubscribe();
        expect(values).toEqual([false, true, false]);
    });

    it('shares one listener and removes it when the last subscriber leaves', () => {
        const { query } = mockMediaQuery(false);
        const unsubscribeFirst = reducedMotion.subscribe(() => undefined);
        const unsubscribeSecond = reducedMotion.subscribe(() => undefined);
        expect(query.addEventListener).toHaveBeenCalledOnce();
        unsubscribeFirst();
        expect(query.removeEventListener).not.toHaveBeenCalled();
        unsubscribeSecond();
        expect(query.removeEventListener).toHaveBeenCalledExactlyOnceWith(
            'change', vi.mocked(query.addEventListener).mock.calls[0][1],
        );
    });

    it('refreshes its cached value when a new subscriber arrives', () => {
        mockMediaQuery(true);
        reducedMotion.subscribe(() => undefined)();
        mockMediaQuery(false);
        const values: boolean[] = [];
        const unsubscribe = reducedMotion.subscribe(value => values.push(value));
        unsubscribe();
        expect(values).toEqual([false]);
    });

    it('reports no preference when matchMedia is unavailable', () => {
        mockMediaQuery(true);
        reducedMotion.subscribe(() => undefined)();
        vi.stubGlobal('matchMedia', undefined);
        const values: boolean[] = [];
        const unsubscribe = reducedMotion.subscribe(value => values.push(value));
        unsubscribe();
        expect(values).toEqual([false]);
    });
});
