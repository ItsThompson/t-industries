import { expect, test } from '@playwright/test';
import { blend, wcagContrast } from 'culori';

test.beforeEach(async ({ page }) => {
    await page.goto('/places');
    await expect(page.locator('.world-map [data-members]')).not.toHaveCount(0);
});

test('continues keyboard navigation after a cluster and returns to its invoker', async ({ page }) => {
    const cluster = page.locator('[data-cluster="bath|swansea"]');
    const popover = page.getByRole('dialog', { name: '2 places' });
    await cluster.focus();
    await page.keyboard.press('Enter');
    await expect(popover.getByRole('button', { name: 'Bath United Kingdom', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(popover.getByRole('button', { name: 'Swansea United Kingdom', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.europe [data-city="bath"]')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(popover.getByRole('button', { name: 'Swansea United Kingdom', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(popover.getByRole('button', { name: 'Close city list' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(cluster).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(popover).not.toBeVisible();
    await expect(cluster).toBeFocused();
});

test('keeps map controls, keyboard focus, and selected text readable', async ({ page }) => {
    const pin = page.locator('.europe [data-city="bath"]');
    await pin.focus();
    const focusColor = await pin.evaluate(element => getComputedStyle(element).outlineColor);
    await page.locator('.city-list [data-city="bath"]').click();
    const colors = await page.evaluate(() => {
        const selected = document.querySelector('.city-list [aria-pressed="true"] > span:nth-child(2)')!;
        const style = getComputedStyle(selected);
        return {
            marker: getComputedStyle(document.querySelector('.pin-head')!).backgroundColor,
            land: getComputedStyle(document.querySelector('.coastline')!).fill,
            water: getComputedStyle(document.querySelector('.map-board')!).backgroundColor,
            paper: getComputedStyle(document.body).backgroundColor,
            text: style.color,
            highlight: style.backgroundColor,
        };
    });
    for (const background of [colors.land, colors.water, colors.paper]) {
        expect(wcagContrast(colors.marker, background)).toBeGreaterThanOrEqual(3);
        expect(wcagContrast(focusColor, background)).toBeGreaterThanOrEqual(3);
    }
    expect(wcagContrast(colors.text, blend([colors.paper, colors.highlight]))).toBeGreaterThanOrEqual(4.5);
});

test('shares one local SVG asset across all maps without embedding coastline data', async ({ page }) => {
    const map = page.locator('.world-map svg');
    const geometry = map.locator('use.coastline');
    await expect(geometry).toHaveAttribute('href', '/places-map.svg#land');
    await expect(page.locator('.map-drawing use.coastline')).toHaveCount(3);
    await expect(page.locator('.map-drawing path')).toHaveCount(0);
    await expect.poll(() => geometry.evaluate((element: SVGGraphicsElement) => element.getBBox().width)).toBeGreaterThan(300);
    const resources = await page.evaluate(() => performance.getEntriesByType('resource')
        .map(entry => new URL(entry.name).pathname).filter(path => path.endsWith('/places-map.svg')));
    expect(resources).toEqual(['/places-map.svg']);
});
