import { expect, test } from '@playwright/test';
import { citiesNote } from '../../src/lib/cities';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';

test.beforeEach(async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route => route.fulfill({ json: ['Design systems'] }));
    await page.goto('/');
});

test('first-website preview loads only on hover and dismisses on pointer exit', async ({ page }) => {
    const screenshotRequests: string[] = [];
    page.on('request', request => {
        if (new URL(request.url()).pathname.endsWith('/old-site.png')) screenshotRequests.push(request.url());
    });
    const trigger = page.locator('[aria-describedby="bio-note-old-site"]');
    const card = page.locator('#bio-note-old-site');
    await expect(card).not.toBeVisible();
    await expect(card.locator('img')).toHaveCount(0);
    expect(screenshotRequests).toHaveLength(0);
    expect(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => new URL(entry.name).pathname.endsWith('/old-site.png')))).toBe(false);
    await trigger.hover();
    await expect(card).toBeVisible();
    await expect(card).toContainText('Old Site / First Website');
    const image = card.getByRole('img', { name: /Home page of the first site/ });
    await expect(image).toHaveAttribute('src', '/old-site.png');
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    expect(screenshotRequests).toHaveLength(1);
    const rectangle = await card.boundingBox();
    expect(rectangle).not.toBeNull();
    expect(rectangle!.x).toBeGreaterThanOrEqual(0);
    expect(rectangle!.x + rectangle!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.mouse.move(0, 0);
    await expect(card).not.toBeVisible();
    await expect(card.locator('img')).toHaveCount(0);
});

test('first-website card supports focus, Escape, and offscreen dismissal', async ({ page }) => {
    const trigger = page.locator('[aria-describedby="bio-note-old-site"]');
    const card = page.locator('#bio-note-old-site');
    await trigger.focus();
    await expect(card).toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS('outline-style', 'solid');
    await expect(trigger).toHaveAccessibleDescription(/Old Site \/ First Website/);
    await page.keyboard.press('Escape');
    await expect(card).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(card).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(trigger).not.toBeInViewport();
    await expect(card).not.toBeVisible();
    await expect(card.locator('img')).toHaveCount(0);
});

test('cities card exposes every city on hover and keyboard focus, then navigates normally', async ({ page }) => {
    const link = page.getByRole('link', { name: /different cities across/ });
    const card = page.locator('#bio-note-places');
    await expect(card).not.toBeVisible();
    await link.hover();
    await expect(card).toBeVisible();
    await expect(card).toContainText(citiesNote());
    await page.mouse.move(0, 0);
    await expect(card).not.toBeVisible();
    await link.focus();
    await expect(card).toBeVisible();
    await expect(link).toHaveAccessibleDescription(new RegExp('Places / 8 Cities'));
    await page.keyboard.press('Escape');
    await expect(card).not.toBeVisible();
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/places');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Places I’ve Called Home');
});

test('phrase cards retain the shared paper treatment', async ({ page }) => {
    await page.locator('[aria-describedby="bio-note-old-site"]').focus();
    const card = page.locator('#bio-note-old-site');
    await expect(card).toHaveClass(/note-surface/);
    await expect(card).toHaveCSS('background-color', 'rgb(255, 254, 244)');
    await expect(card).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('[aria-describedby="bio-note-old-site"]')).toHaveClass(/highlight-band/);
});
