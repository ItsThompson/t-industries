import { afterEach, describe, expect, it, vi } from 'vitest';
import { CITIES } from '$lib/cities';
import { createClusterPopover } from './cluster-popover';
import { clusterCities } from './cluster-cities';
import { installNativePopover } from './__mocks__/browser';
import type { ClusterPopover } from './types';

let controller: ClusterPopover | undefined;
let restoreNative: (() => void) | undefined;
afterEach(() => {
    controller?.destroy();
    controller = undefined;
    restoreNative?.();
    restoreNative = undefined;
    vi.restoreAllMocks();
    document.body.replaceChildren();
});

function setup(anchor: DOMRect, card: DOMRect, viewport = { width: 320, height: 360 }, native = false) {
    if (native) restoreNative = installNativePopover();
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(viewport.width);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(viewport.height);
    const host = document.createElement('main');
    host.className = 'places-page';
    const trigger = document.createElement('button');
    trigger.textContent = '2 places';
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    host.append(trigger, outside);
    document.body.append(host);
    const selected: string[] = [];
    controller = createClusterPopover(host, cityId => selected.push(cityId));
    const popover = host.querySelector<HTMLElement>('.cluster-popover')!;
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(anchor);
    vi.spyOn(popover, 'getBoundingClientRect').mockReturnValue(card);
    const group = clusterCities(CITIES.filter(city => city.continent === 'Europe'), { width: 1094, height: 547 })[0];
    controller.toggle(group, trigger);
    return { controller, trigger, popover, selected, outside };
}

describe('paper cluster popovers', () => {
    it('clamps within the viewport and flips above the source when needed', () => {
        const { popover } = setup(new DOMRect(280, 260, 28, 28), new DOMRect(0, 0, 260, 200));
        expect(popover.style.left).toBe('48px');
        expect(popover.style.top).toBe('50px');
    });

    it('clamps away from the left edge and uses available space below', () => {
        const { popover } = setup(new DOMRect(-8, 4, 28, 28), new DOMRect(0, 0, 260, 200));
        expect(popover.style.left).toBe('12px');
        expect(popover.style.top).toBe('42px');
    });

    it('keeps the top margin in short viewports', () => {
        const { popover } = setup(new DOMRect(146, 150, 28, 28), new DOMRect(0, 0, 260, 176), { width: 320, height: 200 });
        expect(popover.style.top).toBe('12px');
    });

    it('resets expanded state and restores focus on native dismissal', () => {
        const { popover, trigger } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200), undefined, true);
        expect(document.activeElement).toBe(popover.querySelector('[data-cluster-city="bath"]'));
        expect(popover.matches(':popover-open')).toBe(true);
        popover.hidePopover();
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
        expect(popover.hasAttribute('data-open')).toBe(false);
    });

    it('reports a selected member, closes its card, and restores source focus', () => {
        const { popover, selected, trigger } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200));
        popover.querySelector<HTMLButtonElement>('[data-cluster-city="swansea"]')!.click();
        expect(selected).toEqual(['swansea']);
        expect(popover.hidden).toBe(true);
        expect(document.activeElement).toBe(trigger);
    });

    it.each([false, true])('restores focus for Escape and the close control, native=%s', native => {
        const { popover, trigger, controller } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200), undefined, native);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(popover.hasAttribute('data-open')).toBe(false);
        expect(document.activeElement).toBe(trigger);
        const group = clusterCities(CITIES.filter(city => city.continent === 'Europe'), { width: 1094, height: 547 })[0];
        controller.toggle(group, trigger);
        popover.querySelector<HTMLButtonElement>('[data-close-cluster]')!.click();
        expect(popover.hasAttribute('data-open')).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    it.each([false, true])('does not steal focus from an outside click or tap target, native=%s', native => {
        const { popover, trigger, outside } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200), undefined, native);
        outside.focus();
        outside.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        outside.click();
        expect(popover.hasAttribute('data-open')).toBe(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(outside);
    });

    it.each([false, true])('does not focus the source when outside dismissal precedes default pointer focus, native=%s', native => {
        const { popover, trigger, outside } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200), undefined, native);
        const focus = vi.spyOn(trigger, 'focus');
        outside.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        expect(popover.hasAttribute('data-open')).toBe(false);
        expect(focus).not.toHaveBeenCalled();
        expect(document.activeElement).not.toBe(trigger);
    });

    it.each([false, true])('reopens at the first focused city after the list was scrolled, native=%s', native => {
        const { controller, trigger, popover } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 136), { width: 320, height: 160 }, native);
        popover.scrollTop = 111;
        controller.close();
        const group = clusterCities(CITIES.filter(city => city.continent === 'Europe'), { width: 1094, height: 547 })[0];
        controller.toggle(group, trigger);
        expect(popover.scrollTop).toBe(0);
        expect(document.activeElement).toBe(popover.querySelector('[data-cluster-city="bath"]'));
    });

    it('removes every document and viewport listener on destroy', () => {
        const addDocumentListener = vi.spyOn(document, 'addEventListener');
        const removeDocumentListener = vi.spyOn(document, 'removeEventListener');
        const addWindowListener = vi.spyOn(window, 'addEventListener');
        const removeWindowListener = vi.spyOn(window, 'removeEventListener');
        const { controller } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200));
        const documentListeners = addDocumentListener.mock.calls.filter(([name]) => ['pointerdown', 'click', 'keydown'].includes(name));
        const windowListeners = addWindowListener.mock.calls.filter(([name]) => ['scroll', 'resize'].includes(name));
        controller.destroy();
        expect(documentListeners).toHaveLength(3);
        expect(windowListeners).toHaveLength(2);
        const captureValue = (options?: boolean | EventListenerOptions) => typeof options === 'boolean' ? options : options?.capture ?? false;
        const removedDocumentListeners = removeDocumentListener.mock.calls.map(([name, listener, options]) => [name, listener, captureValue(options)]);
        const removedWindowListeners = removeWindowListener.mock.calls.map(([name, listener, options]) => [name, listener, captureValue(options)]);
        for (const [name, listener, options] of documentListeners) {
            expect(removedDocumentListeners).toContainEqual([name, listener, captureValue(options)]);
        }
        for (const [name, listener, options] of windowListeners) {
            expect(removedWindowListeners).toContainEqual([name, listener, captureValue(options)]);
        }
    });

    it('repositions on viewport resize and nested scrolling, then removes those listeners on destroy', () => {
        const { popover, trigger, controller } = setup(new DOMRect(140, 80, 28, 28), new DOMRect(0, 0, 260, 200));
        vi.mocked(trigger.getBoundingClientRect).mockReturnValue(new DOMRect(0, 4, 28, 28));
        window.dispatchEvent(new Event('resize'));
        expect(popover.style.left).toBe('12px');
        expect(popover.style.top).toBe('42px');
        vi.mocked(trigger.getBoundingClientRect).mockReturnValue(new DOMRect(280, 260, 28, 28));
        document.dispatchEvent(new Event('scroll'));
        expect(popover.style.left).toBe('48px');
        expect(popover.style.top).toBe('50px');
        const readAnchor = vi.mocked(trigger.getBoundingClientRect);
        readAnchor.mockClear();
        controller.destroy();
        window.dispatchEvent(new Event('resize'));
        document.dispatchEvent(new Event('scroll'));
        expect(readAnchor).not.toHaveBeenCalled();
        expect(popover.isConnected).toBe(false);
    });
});
