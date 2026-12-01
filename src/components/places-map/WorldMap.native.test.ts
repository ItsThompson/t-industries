import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { PlacesExplorer } from './index';
import { installMapMeasurements, installNativePopover } from './__mocks__/browser';

let restoreNative: (() => void) | undefined;
afterEach(() => { cleanup(); restoreNative?.(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function required(selector: string): HTMLElement {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Missing ${selector}`);
    return element;
}

async function pointerClick(element: HTMLElement) {
    await fireEvent.pointerDown(element);
    await fireEvent.pointerUp(element);
    await fireEvent.click(element);
}

describe('native cluster invokers', () => {
    it('toggles an open marker closed instead of dismissing before click and reopening', async () => {
        installMapMeasurements();
        restoreNative = installNativePopover();
        const showPopover = vi.spyOn(HTMLElement.prototype, 'showPopover');
        render(PlacesExplorer);
        await tick();
        const cluster = required('[data-cluster="bath|swansea"]');
        await pointerClick(cluster);
        expect(showPopover).toHaveBeenCalledWith({ source: cluster });
        expect(required('.cluster-popover').matches(':popover-open')).toBe(true);
        expect(document.activeElement).toBe(required('[data-cluster-city="bath"]'));
        await pointerClick(cluster);
        expect(required('.cluster-popover').matches(':popover-open')).toBe(false);
        expect(cluster.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(cluster);
    });

    it('prevents duplicate native default toggles while switching clusters and closing by keyboard', async () => {
        installMapMeasurements();
        restoreNative = installNativePopover();
        render(PlacesExplorer);
        await tick();
        const europe = required('[data-cluster="bath|swansea"]');
        const asia = required('[data-cluster="hong-kong|shanghai|taipei"]');
        await pointerClick(europe);
        expect(required('.cluster-popover').matches(':popover-open')).toBe(true);
        await pointerClick(asia);
        expect(required('.cluster-popover').matches(':popover-open')).toBe(true);
        expect(europe.getAttribute('aria-expanded')).toBe('false');
        expect(asia.getAttribute('aria-expanded')).toBe('true');
        await fireEvent.keyDown(document, { key: 'Escape' });
        expect(required('.cluster-popover').matches(':popover-open')).toBe(false);
        expect(document.activeElement).toBe(asia);
    });
});
