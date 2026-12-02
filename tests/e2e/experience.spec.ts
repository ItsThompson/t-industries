import { expect, test } from '@playwright/test';
import { experiences } from '../../src/lib/experiences';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';

const chronological = [...experiences].sort((left, right) => left.startMonthIso.localeCompare(right.startMonthIso));

test.beforeEach(async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route => route.fulfill({ json: ['Design systems'] }));
    await page.goto('/experience');
});

test('every role expands independently with its complete description and artwork', async ({ page }) => {
    const timeline = page.getByRole('region', { name: 'Experience timeline', exact: true });
    await expect(timeline.locator('li')).toHaveCount(chronological.length);
    expect(await timeline.locator('li').evaluateAll(stops => stops.map(stop => stop.getAttribute('data-id'))))
        .toEqual(chronological.map(experience => experience.id));
    for (const experience of chronological) {
        const stop = timeline.locator(`[data-id="${experience.id}"]`);
        const cover = stop.getByRole('button');
        const details = stop.locator(`#description-${experience.id}`);
        await expect(cover).toHaveAttribute('aria-expanded', 'false');
        await expect(cover).toHaveAttribute('aria-controls', `description-${experience.id}`);
        await expect(details).toBeHidden();
        await expect.poll(() => stop.locator('.role-illustration').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
        await cover.click();
        await expect(cover).toHaveAttribute('aria-expanded', 'true');
        await expect(details).toBeVisible();
        await expect(details.getByText(experience.description, { exact: true })).toBeVisible();
        await expect(details).toHaveAttribute('tabindex', '0');
    }
    await expect(timeline.locator('[aria-expanded="true"]')).toHaveCount(chronological.length);
    for (const experience of chronological) {
        const cover = timeline.locator(`[data-id="${experience.id}"]`).getByRole('button');
        await cover.click();
        await expect(cover).toHaveAttribute('aria-expanded', 'false');
        await expect(timeline.locator(`#description-${experience.id}`)).toBeHidden();
    }
});

test('keyboard disclosure exposes details in the tab order without losing focus', async ({ page }) => {
    const stop = page.locator(`[data-id="${chronological[0].id}"]`);
    const cover = stop.getByRole('button');
    const details = stop.getByRole('region', { name: `${chronological[0].company} details`, exact: true });
    await cover.focus();
    await page.keyboard.press('Enter');
    await expect(cover).toHaveAttribute('aria-expanded', 'true');
    await expect(cover).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(details).toBeFocused();
    await expect(details).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Shift+Tab');
    await expect(cover).toBeFocused();
    await page.keyboard.press('Space');
    await expect(cover).toHaveAttribute('aria-expanded', 'false');
    await expect(details).toBeHidden();
    await expect(cover).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator(`[data-id="${chronological[1].id}"]`).getByRole('button')).toBeFocused();
});

test('native scrolling reaches long descriptions and the final role', async ({ page }) => {
    const timeline = page.getByRole('region', { name: 'Experience timeline', exact: true });
    const last = page.locator(`[data-id="${chronological.at(-1)!.id}"]`);
    await last.getByRole('button').click();
    const details = last.locator('.flap');
    if (page.viewportSize()!.width >= 1024) {
        expect(await timeline.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
        expect(await timeline.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
        expect(await details.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
        await details.focus();
        await page.keyboard.press('End');
        await expect.poll(() => details.evaluate(element => element.scrollTop + element.clientHeight >= element.scrollHeight - 1)).toBe(true);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
    } else {
        expect(await timeline.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
        await details.scrollIntoViewIfNeeded();
        await expect(details).toBeInViewport();
        expect(await details.evaluate(element => element.scrollHeight <= element.clientHeight)).toBe(true);
        expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    }
    await expect(details.getByText(chronological.at(-1)!.description, { exact: true })).toBeVisible();
});

test('reload and history reentry reset disclosures and scroll positions', async ({ page }) => {
    const timeline = page.getByRole('region', { name: 'Experience timeline', exact: true });
    await page.locator(`[data-id="${chronological.at(-1)!.id}"]`).getByRole('button').click();
    await page.reload();
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);
    await expect.poll(() => timeline.evaluate(element => element.scrollLeft)).toBe(0);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.locator(`[data-id="${chronological.at(-1)!.id}"]`).getByRole('button').click();
    await page.getByRole('link', { name: '← Back to home', exact: true }).click();
    await expect(page).toHaveURL('/');
    await page.goBack();
    await expect(page).toHaveURL('/experience');
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);
    await expect.poll(() => timeline.evaluate(element => element.scrollLeft)).toBe(0);
    await expect.poll(() => timeline.evaluate(element => element.scrollTop)).toBe(0);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.goForward();
    await expect(page).toHaveURL('/');
    await page.getByRole('link', { name: 'View all experience', exact: true }).click();
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);
    await expect.poll(() => timeline.evaluate(element => element.scrollLeft)).toBe(0);
});

for (const viewport of [
    { width: 320, height: 780 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 560 },
    { width: 1280, height: 640 },
    { width: 1440, height: 1000 },
]) {
    test(`timeline stays readable at ${viewport.width}x${viewport.height}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        for (const experience of chronological) {
            const stop = page.locator(`[data-id="${experience.id}"]`);
            await stop.getByRole('button').click();
            const details = stop.locator('.flap');
            await expect(details.getByText(experience.description, { exact: true })).toBeVisible();
            expect(await details.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
            const coverFits = await stop.locator('.company, .role, .dates').evaluateAll(labels => labels.every(label => label.scrollWidth <= label.clientWidth));
            expect(coverFits).toBe(true);
            expect(await details.evaluate(element => element.getAnimations().length)).toBe(0);
        }
    });
}
