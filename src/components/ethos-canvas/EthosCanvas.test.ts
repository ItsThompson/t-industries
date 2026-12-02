import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { buildAfterNavigate, resetAfterNavigate, triggerAfterNavigate } from '$lib/__mocks__/app-navigation';
import { setPageUrl } from '$lib/__mocks__/app-stores';
import { ETHOS_ITEMS, ethosAnchorId } from '$lib/ethos';
import EthosCanvas from './EthosCanvas.svelte';
import { captureEthosNavigation } from './navigation-intent';

let frames: Map<number, FrameRequestCallback>;
let nextFrame: number;
let reducedMotion: boolean;
let motionListeners: Set<(event: MediaQueryListEvent) => void>;
const scrollIntoView = vi.fn();
const cancelAnimation = vi.fn();
const animate = vi.fn(() => ({ cancel: cancelAnimation }));

async function finishReveal(): Promise<void> {
    await tick();
    await Promise.resolve();
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(0);
    await tick();
}

async function navigate(target: string | null, type: 'link' | 'popstate' | 'enter' = 'link'): Promise<void> {
    setPageUrl('/ethos', target === null ? '' : `?highlight=${target}`);
    await tick();
    triggerAfterNavigate(buildAfterNavigate({ type }));
    await finishReveal();
}

function selected(container: HTMLElement): string[] {
    return [...container.querySelectorAll('article[data-selected="true"]')].map(article => article.id);
}

beforeEach(() => {
    frames = new Map();
    nextFrame = 0;
    reducedMotion = false;
    motionListeners = new Set();
    resetAfterNavigate();
    setPageUrl('/ethos');
    vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => {
        frames.set(++nextFrame, callback);
        return nextFrame;
    }));
    vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => frames.delete(id)));
    vi.stubGlobal('matchMedia', vi.fn(() => ({
        get matches() { return reducedMotion; },
        addEventListener: (_event: string, callback: (event: MediaQueryListEvent) => void) => motionListeners.add(callback),
        removeEventListener: (_event: string, callback: (event: MediaQueryListEvent) => void) => motionListeners.delete(callback)
    })));
    Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView });
    Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate });
    scrollIntoView.mockClear();
    animate.mockClear();
    cancelAnimation.mockClear();
});

afterEach(() => {
    cleanup();
    resetAfterNavigate();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    Reflect.deleteProperty(Element.prototype, 'animate');
});

describe('canvas ethos content', () => {
    it('exposes every shared title and both complete paragraphs without prototype controls', () => {
        const { container, getByRole, getAllByText } = render(EthosCanvas);
        expect(container.querySelectorAll('article')).toHaveLength(3);
        for (const item of ETHOS_ITEMS) {
            expect(getByRole('link', { name: item.title }).getAttribute('href')).toBe(`/ethos?highlight=${item.id}`);
            expect(container.textContent).toContain(item.description);
            expect(container.textContent).toContain(item.walkingTheWalk);
            expect(container.querySelector(`#${ethosAnchorId(item.id)}`)?.getAttribute('tabindex')).toBe('-1');
        }
        expect(getAllByText('In practice')).toHaveLength(3);
        expect(container.textContent).not.toMatch(/Walking the walk|03 principles|Canvas study|Design notes|Loose sheets/);
        expect(container.querySelector('button, details, [draggable="true"]')).toBeNull();
    });

    it.each(ETHOS_ITEMS)('selects only $id on direct arrival without stealing focus', async item => {
        setPageUrl('/ethos', `?highlight=${item.id}`);
        const { container } = render(EthosCanvas);
        triggerAfterNavigate(buildAfterNavigate({ type: 'enter' }));
        await finishReveal();
        expect(selected(container)).toEqual([ethosAnchorId(item.id)]);
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(animate).toHaveBeenCalledTimes(1);
        expect(document.activeElement?.tagName).toBe('BODY');
    });

    it.each([null, 'unknown'])('keeps sheets neutral and does not reveal target %s', async target => {
        const { container } = render(EthosCanvas);
        await navigate(target);
        expect(selected(container)).toEqual([]);
        expect(scrollIntoView).not.toHaveBeenCalled();
        expect(animate).not.toHaveBeenCalled();
    });

    it('restores selection through query changes, history and clearing', async () => {
        const { container } = render(EthosCanvas);
        await navigate('global-perspective');
        await navigate('continuous-learning');
        expect(selected(container)).toEqual(['ethos-continuous-learning']);
        await navigate('global-perspective', 'popstate');
        expect(selected(container)).toEqual(['ethos-global-perspective']);
        await navigate('continuous-learning', 'popstate');
        expect(selected(container)).toEqual(['ethos-continuous-learning']);
        await navigate(null);
        expect(selected(container)).toEqual([]);
    });
});

describe('canvas ethos feedback', () => {
    it('waits for navigation and the DOM before revealing, without a second mount reveal', async () => {
        setPageUrl('/ethos', '?highlight=global-perspective');
        render(EthosCanvas);
        await finishReveal();
        expect(scrollIntoView).not.toHaveBeenCalled();
        triggerAfterNavigate(buildAfterNavigate({ type: 'enter' }));
        expect(scrollIntoView).not.toHaveBeenCalled();
        await finishReveal();
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it('replays same-title selection once through the normal navigation lifecycle', async () => {
        const { getByRole } = render(EthosCanvas);
        await navigate('global-perspective');
        await fireEvent.click(getByRole('link', { name: 'Global Perspective' }), { detail: 1 });
        expect(animate).toHaveBeenCalledTimes(1);
        await navigate('global-perspective');
        expect(animate).toHaveBeenCalledTimes(2);
        expect(cancelAnimation).toHaveBeenCalled();
    });

    it('hands keyboard intent from a homepage anchor to the newly mounted destination', async () => {
        const anchor = document.createElement('a');
        anchor.href = '/ethos?highlight=continuous-learning';
        anchor.addEventListener('click', captureEthosNavigation);
        anchor.dispatchEvent(new MouseEvent('click', { detail: 0 }));
        setPageUrl('/ethos', '?highlight=continuous-learning');
        render(EthosCanvas);
        triggerAfterNavigate(buildAfterNavigate({ type: 'link' }));
        await finishReveal();
        expect(document.activeElement?.id).toBe('ethos-continuous-learning');
    });

    it('discards pending focus intent on a direct load', async () => {
        const { getByRole } = render(EthosCanvas);
        await fireEvent.click(getByRole('link', { name: 'Continuous Learning' }), { detail: 0 });
        await navigate('continuous-learning', 'enter');
        expect(document.activeElement?.tagName).toBe('BODY');
        await navigate('continuous-learning');
        expect(document.activeElement?.tagName).toBe('BODY');
    });

    it('focuses keyboard title navigation but not pointer title navigation', async () => {
        const { getByRole } = render(EthosCanvas);
        await fireEvent.click(getByRole('link', { name: 'Continuous Learning' }), { detail: 0 });
        await navigate('continuous-learning');
        expect(document.activeElement?.id).toBe('ethos-continuous-learning');
        const active = document.activeElement;
        if (active instanceof HTMLElement) active.blur();
        await fireEvent.click(getByRole('link', { name: 'Impactful Purpose' }), { detail: 1 });
        await navigate('impactful-purpose');
        expect(document.activeElement?.tagName).toBe('BODY');
    });

    it('keeps native modifier clicks unhandled and does not queue destination focus', async () => {
        const { getByRole } = render(EthosCanvas);
        const event = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, detail: 0 });
        getByRole('link', { name: 'Continuous Learning' }).dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        await navigate('continuous-learning');
        expect(document.activeElement?.tagName).toBe('BODY');
    });

    it.each([[390, 'center'], [1512, 'nearest']])('uses appropriate reveal alignment at %spx', async (width, block) => {
        vi.stubGlobal('innerWidth', width);
        render(EthosCanvas);
        await navigate('impactful-purpose');
        expect(scrollIntoView).toHaveBeenCalledWith({ block, inline: 'nearest', behavior: 'smooth' });
    });

    it('suppresses motion initially and follows live preference changes', async () => {
        reducedMotion = true;
        const { container } = render(EthosCanvas);
        await navigate('continuous-learning');
        expect(animate).not.toHaveBeenCalled();
        expect(scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'auto' }));
        reducedMotion = false;
        for (const listener of motionListeners) listener(Object.assign(new Event('change'), { matches: false, media: '(prefers-reduced-motion: reduce)' }));
        await navigate('impactful-purpose');
        expect(animate).toHaveBeenCalledTimes(1);
        reducedMotion = true;
        for (const listener of motionListeners) listener(Object.assign(new Event('change'), { matches: true, media: '(prefers-reduced-motion: reduce)' }));
        await tick();
        expect(cancelAnimation).toHaveBeenCalled();
        expect(container.querySelector('[data-reduced-motion="true"]')).not.toBeNull();
        await navigate('global-perspective');
        expect(scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'auto' }));
        expect(animate).toHaveBeenCalledTimes(1);
    });

    it('cancels an obsolete reveal and only animates the latest target', async () => {
        render(EthosCanvas);
        setPageUrl('/ethos', '?highlight=continuous-learning');
        await tick();
        triggerAfterNavigate();
        await tick();
        await navigate('impactful-purpose');
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(scrollIntoView.mock.instances[0]).toHaveProperty('id', 'ethos-impactful-purpose');
    });

    it('does not schedule work when destroyed before tick completes', async () => {
        setPageUrl('/ethos', '?highlight=global-perspective');
        const { unmount } = render(EthosCanvas);
        triggerAfterNavigate(buildAfterNavigate({ type: 'enter' }));
        unmount();
        await finishReveal();
        expect(scrollIntoView).not.toHaveBeenCalled();
        expect(animate).not.toHaveBeenCalled();
        expect(frames.size).toBe(0);
    });

    it('cancels pending reveal, running animation and preference subscription on teardown', async () => {
        const { unmount } = render(EthosCanvas);
        await navigate('global-perspective');
        setPageUrl('/ethos', '?highlight=impactful-purpose');
        await tick();
        triggerAfterNavigate();
        await tick();
        unmount();
        await finishReveal();
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(cancelAnimation).toHaveBeenCalled();
        expect(motionListeners.size).toBe(0);
        expect(frames.size).toBe(0);
    });
});
