import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { CITIES } from '$lib/cities';
import { base } from '$app/paths';
import { CANVAS_PATH } from '$lib/routes';
import { PlacesExplorer } from './index';
import { installMapMeasurements } from './__mocks__/browser';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function required<T extends Element = HTMLElement>(selector: string): T {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`Missing ${selector}`);
    return element;
}

async function setup(width = 1094) {
    const browser = installMapMeasurements(width);
    const rendered = render(PlacesExplorer);
    await tick();
    return { ...rendered, browser };
}

describe('places explorer', () => {
    it('renders only the complete canvas page and canonical cities', async () => {
        await setup();
        expect(required('h1').textContent).toBe('places lived.');
        expect(document.querySelectorAll('main')).toHaveLength(1);
        expect(required('.back-link').getAttribute('href')).toBe(`${base}${CANVAS_PATH}`);
        expect(document.querySelectorAll('.city-list button')).toHaveLength(CITIES.length);
        const represented = [...document.querySelectorAll<HTMLElement>('.world-map [data-members]')]
            .flatMap(marker => marker.dataset.members!.split(' '));
        expect(represented.sort()).toEqual(CITIES.map(city => city.id).sort());
        expect(document.querySelectorAll('dialog, select, fieldset, [data-design], .explorer-sidebar, .preview-chrome')).toHaveLength(0);
        expect(document.body.textContent).not.toMatch(/PINNED MAP|a geography of home|Natural Earth|The folded atlas|DESIGN NOTE/);
    });

    it('keeps all eight cities in the continent index and main-map membership', async () => {
        await setup();
        expect([...document.querySelectorAll('.city-group h2')].map(heading => heading.textContent)).toEqual(['North America1', 'Europe2', 'Asia5']);
        expect([...document.querySelectorAll<HTMLElement>('.city-list button')].map(button => button.dataset.city)).toEqual(
            ['livingston', 'bath', 'swansea', 'hong-kong', 'taipei', 'chengdu', 'shanghai', 'singapore'],
        );
        expect(document.querySelectorAll('.regional-map')).toHaveLength(2);
    });

    it('opens a main-map cluster without hiding the complete index', async () => {
        await setup();
        expect(document.querySelectorAll('.world-map .map-pin')).toHaveLength(5);
        const cluster = required<HTMLButtonElement>('[data-cluster="bath|swansea"]');
        expect(cluster.textContent?.trim()).toBe('2');
        await fireEvent.click(cluster);
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(true);
        expect([...document.querySelectorAll<HTMLElement>('[data-cluster-city]')].map(city => city.dataset.clusterCity)).toEqual(['bath', 'swansea']);
        expect(cluster.getAttribute('aria-expanded')).toBe('true');
        expect(document.activeElement).toBe(required('[data-cluster-city="bath"]'));
        expect(document.querySelectorAll('.places-index [data-city]')).toHaveLength(8);
    });

    it('selects a member across the map, region, index, and footer, and restores marker focus', async () => {
        await setup();
        const cluster = required<HTMLButtonElement>('[data-cluster="bath|swansea"]');
        await fireEvent.click(cluster);
        await fireEvent.click(required('[data-cluster-city="swansea"]'));
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(false);
        expect(cluster.getAttribute('aria-expanded')).toBe('false');
        expect(cluster.dataset.selected).toBe('true');
        expect(document.activeElement).toBe(cluster);
        expect(required('.city-list [data-city="swansea"]').getAttribute('aria-pressed')).toBe('true');
        expect(required('.europe [data-city="swansea"]').getAttribute('aria-pressed')).toBe('true');
        expect(required('.selection strong').textContent).toBe('Swansea');
    });

    it('opens only one list and toggles that list through its marker', async () => {
        await setup();
        const europe = required('[data-cluster="bath|swansea"]');
        const asia = required('[data-cluster="hong-kong|shanghai|taipei"]');
        await fireEvent.click(europe);
        await fireEvent.click(asia);
        expect(document.querySelectorAll('.cluster-popover')).toHaveLength(1);
        expect(europe.getAttribute('aria-expanded')).toBe('false');
        expect(asia.getAttribute('aria-expanded')).toBe('true');
        expect([...document.querySelectorAll<HTMLElement>('[data-cluster-city]')].map(city => city.dataset.clusterCity).sort()).toEqual(['hong-kong', 'shanghai', 'taipei']);
        await fireEvent.click(asia);
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(false);
    });

    it('closes changed membership while preserving selected city and focused member', async () => {
        const { browser } = await setup();
        await fireEvent.click(required('.city-list [data-city="taipei"]'));
        await fireEvent.click(required('[data-cluster="hong-kong|shanghai|taipei"]'));
        required('[data-cluster-city="taipei"]').focus();
        const regions = required('.regional-row').innerHTML;
        browser.resize(328);
        await tick();
        const cluster = required<HTMLElement>('.world-map [data-members~="taipei"]');
        expect(cluster.dataset.members!.split(' ')).toHaveLength(5);
        expect(cluster.dataset.selected).toBe('true');
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(false);
        expect(required('.city-list [data-city="taipei"]').getAttribute('aria-pressed')).toBe('true');
        expect(required('.selection strong').textContent).toBe('Taipei');
        expect(document.activeElement).toBe(cluster);
        expect(required('.regional-row').innerHTML).toBe(regions);
    });

    it('retains unchanged open membership, marker nodes, and member focus across resize', async () => {
        const { browser } = await setup();
        const europe = required('[data-cluster="bath|swansea"]');
        await fireEvent.click(europe);
        const swansea = required('[data-cluster-city="swansea"]');
        swansea.focus();
        browser.resize(328);
        await tick();
        expect(required('[data-cluster="bath|swansea"]')).toBe(europe);
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(true);
        expect(europe.getAttribute('aria-expanded')).toBe('true');
        expect(document.activeElement).toBe(swansea);
        expect(document.querySelectorAll('.world-map .map-pin')).toHaveLength(3);
    });

    it('keeps selection when a cluster splits into single markers', async () => {
        const { browser } = await setup();
        await fireEvent.click(required('.city-list [data-city="taipei"]'));
        browser.resize(1900);
        await tick();
        const marker = required<HTMLElement>('.world-map [data-city="taipei"]');
        expect(marker.getAttribute('aria-pressed')).toBe('true');
        expect(marker.dataset.selected).toBe('true');
        expect(required('.selection strong').textContent).toBe('Taipei');
    });

    it('waits for positive observer dimensions and cleans up observers and popovers', async () => {
        const { browser, unmount } = await setup(0);
        expect(document.querySelectorAll('.world-map .map-pin')).toHaveLength(0);
        browser.resize(1094);
        await tick();
        expect(document.querySelectorAll('.world-map .map-pin')).toHaveLength(5);
        expect(browser.observerCount).toBe(1);
        await unmount();
        expect(browser.observerCount).toBe(0);
        expect(document.querySelector('.cluster-popover')).toBeNull();
    });

    it('shows totals once and preserves only the approved map labels', async () => {
        await setup();
        expect(document.querySelectorAll('.place-count')).toHaveLength(1);
        expect(required('.place-count').textContent).toContain('8 cities');
        expect(required('.place-count').textContent).toContain('3 continents');
        expect(document.querySelectorAll('.map-topline, .ocean-label')).toHaveLength(0);
        expect(required('.map-composition').textContent).not.toMatch(/PLACES LIVED|CITIES|CONTINENTS|A closer look/);
        expect([...document.querySelectorAll('.regional-map h2')].map(heading => heading.textContent)).toEqual(['United Kingdom', 'East Asia']);
    });

    it('starts without any selection', async () => {
        await setup();
        expect(document.querySelectorAll('[data-city][aria-pressed="true"]')).toHaveLength(0);
        expect(required('.selection').textContent).toBe('');
    });

    it('synchronizes every canonical city and clears the previous selection', async () => {
        await setup();
        for (const city of CITIES) {
            await fireEvent.click(required(`.city-list [data-city="${city.id}"]`));
            expect(required('.selection strong').textContent).toBe(city.name);
            expect(required('.selection').textContent).toContain(city.region);
            for (const button of document.querySelectorAll<HTMLElement>('[data-city]')) {
                expect(button.getAttribute('aria-pressed')).toBe(String(button.dataset.city === city.id));
            }
            expect(required<HTMLElement>(`.world-map [data-members~="${city.id}"]`).dataset.selected).toBe('true');
        }
    });

    it('preserves focus when selecting from the city index', async () => {
        await setup();
        const city = required('.city-list [data-city="swansea"]');
        city.focus();
        await fireEvent.click(city);
        expect(document.activeElement).toBe(city);
        expect(city.getAttribute('aria-pressed')).toBe('true');
    });

    it('selects the same city from a regional marker and shows its coordinates', async () => {
        await setup();
        await fireEvent.click(required('.regional-map [data-city="bath"] .pin-head'));
        expect(required('.city-list [data-city="bath"]').getAttribute('aria-pressed')).toBe('true');
        expect(required<HTMLElement>('.world-map [data-members~="bath"]').dataset.selected).toBe('true');
        expect(required('.selection').textContent).toContain('51.38°N');
    });

    it('renders finite local geometry and accurate regional marker positions', async () => {
        await setup(0);
        expect(required('.map-composition').innerHTML).not.toMatch(/NaN|Infinity|<img|https:\/\/|north-arrow|inset-intro|map-bottomline|data-framing/);
        expect(required('.world-map svg').getAttribute('viewBox')).toBe('-180 -90 360 180');
        expect(document.querySelectorAll('.regional-map .map-pin')).toHaveLength(6);
        expect(required('.world-map .pin-layer').childElementCount).toBe(0);
        for (const button of document.querySelectorAll<HTMLElement>('.regional-map .map-pin')) {
            const city = CITIES.find(candidate => candidate.id === button.dataset.city)!;
            const bounds = button.closest('.regional-map')!.querySelector('svg')!.getAttribute('viewBox')!.split(' ').map(Number);
            expect(button.style.left).toBe(`${(city.longitude - bounds[0]) / bounds[2] * 100}%`);
            expect(button.style.top).toBe(`${(-city.latitude - bounds[1]) / bounds[3] * 100}%`);
        }
    });

    it('uses shared local geometry without scripts, tiles, or third-party map resources', async () => {
        const fetch = vi.spyOn(window, 'fetch');
        await setup();
        expect(document.querySelectorAll('script[src], img, iframe, link[rel="stylesheet"]')).toHaveLength(0);
        expect(required('.coastline').getAttribute('href')).toBe(`${base}/places-map.svg#land`);
        expect(document.querySelectorAll('.map-drawing path')).toHaveLength(0);
        await fireEvent.click(required('.city-list [data-city="taipei"]'));
        expect(required('.selection strong').textContent).toBe('Taipei');
        expect(fetch).not.toHaveBeenCalled();
    });

    it('preserves focus when regrouping replaces a focused main marker', async () => {
        const { browser } = await setup();
        const oldMarker = required('.world-map [data-members~="hong-kong"]');
        oldMarker.focus();
        browser.resize(328);
        await tick();
        const replacement = required('.world-map [data-members~="hong-kong"]');
        expect(replacement).not.toBe(oldMarker);
        expect(oldMarker.isConnected).toBe(false);
        expect(document.activeElement).toBe(replacement);
        browser.resize(1900);
        await tick();
        expect(document.activeElement).toBe(required('.world-map [data-members~="hong-kong"]'));
    });

    it('preserves outside focus when regrouping closes an unfocused popover', async () => {
        const { browser } = await setup();
        await fireEvent.click(required('[data-cluster="hong-kong|shanghai|taipei"]'));
        const outside = required('.back-link');
        outside.focus();
        browser.resize(328);
        await tick();
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(false);
        expect(document.activeElement).toBe(outside);
    });

    it('keeps stable marker nodes and ignores repeated or unavailable observer measurements', async () => {
        const { browser } = await setup();
        const original = [...document.querySelectorAll('.world-map [data-members]')];
        for (const size of [{ width: 1094, height: 547 }, { width: 0, height: 0 }, { width: NaN, height: 547 }, { width: Infinity, height: 547 }]) {
            browser.resize(size.width, size.height);
            await tick();
            const current = [...document.querySelectorAll('.world-map [data-members]')];
            expect(current).toHaveLength(original.length);
            for (const [index, marker] of current.entries()) expect(marker).toBe(original[index]);
        }
    });

    it('uses unrotated CSS dimensions rather than the rotated map bounding rectangle', async () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 328, 164));
        await setup(1094);
        expect(document.querySelectorAll('.world-map [data-members]')).toHaveLength(5);
        expect(required<HTMLElement>('[data-cluster="hong-kong|shanghai|taipei"]').dataset.members!.split(' ')).toHaveLength(3);
    });

    it('uses the latest resize and cancels pending focus work after unmount', async () => {
        const { browser, unmount } = await setup();
        required('.world-map [data-members~="hong-kong"]').focus();
        browser.resize(328);
        browser.resize(1900);
        await tick();
        expect(document.querySelectorAll('.world-map [data-members]')).toHaveLength(7);
        expect(document.activeElement).toBe(required('.world-map [data-members~="hong-kong"]'));
        browser.resize(328);
        await unmount();
        await tick();
        expect(browser.observerCount).toBe(0);
        expect(document.querySelector('.cluster-popover')).toBeNull();
    });

    it('closes an open list when selecting from the index without changing index focus', async () => {
        await setup();
        await fireEvent.click(required('[data-cluster="bath|swansea"]'));
        const entry = required('.city-list [data-city="taipei"]');
        entry.focus();
        await fireEvent.click(entry);
        expect(required('.cluster-popover').hasAttribute('data-open')).toBe(false);
        expect(required('.selection strong').textContent).toBe('Taipei');
        expect(document.activeElement).toBe(entry);
    });

    it('uses canonical names, regions, and coordinates instead of a second city snapshot', async () => {
        await setup();
        for (const city of CITIES) {
            const entry = required(`.city-list [data-city="${city.id}"]`);
            expect(entry.textContent).toContain(city.name);
            expect(entry.textContent).toContain(city.region);
            await fireEvent.click(entry);
            const latitude = `${Math.abs(city.latitude).toFixed(2)}°${city.latitude >= 0 ? 'N' : 'S'}`;
            const longitude = `${Math.abs(city.longitude).toFixed(2)}°${city.longitude >= 0 ? 'E' : 'W'}`;
            expect(required('.coordinates').textContent).toContain(latitude);
            expect(required('.coordinates').textContent).toContain(longitude);
        }
    });
});
