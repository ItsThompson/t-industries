import { expect, test } from '@playwright/test';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';

const pages = [
    { path: '/', title: 'Thompson Tong | Software Engineer' },
    { path: '/experience', title: 'Experience | Thompson Tong' },
    { path: '/places', title: 'Places Lived | Thompson Tong' },
    { path: '/ethos', title: 'Ethos | Thompson Tong' },
];

for (const destination of pages) {
    test(`${destination.path} prerenders paper, grain, content, and metadata before hydration`, async ({ browser, baseURL }) => {
        const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
        const page = await context.newPage();
        const response = await page.goto(destination.path);
        expect(response?.ok()).toBe(true);
        await expect(page).toHaveTitle(destination.title);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 239, 226)');
        const grain = page.locator('div[aria-hidden="true"][style*="grain.svg"]');
        await expect(grain).toHaveCount(1);
        await expect(grain).toHaveCSS('position', 'fixed');
        await expect(grain).toHaveCSS('pointer-events', 'none');
        expect(Number(await grain.evaluate(element => getComputedStyle(element).opacity))).toBeGreaterThan(0);
        await expect(page.locator('canvas')).toHaveCount(0);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://thompsontong.com${destination.path === '/' ? '/' : destination.path}`);
        if (destination.path !== '/') {
            const home = page.getByRole('link', { name: '← Back to home', exact: true });
            expect(await home.evaluate((link: HTMLAnchorElement) => new URL(link.href).pathname)).toBe('/');
            await home.click();
            await expect(page).toHaveURL('/');
        }
        await context.close();
    });
}

test('all page links, returns, and history retain one ripple instance', async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route => route.fulfill({ json: ['Design systems'] }));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveCount(1);
    const ripple = await page.locator('canvas').elementHandle();
    expect(ripple).not.toBeNull();
    for (const destination of [
        { name: 'View all experience', path: '/experience' },
        { name: /different cities across/, path: '/places' },
        { name: 'global perspective', path: '/ethos?highlight=global-perspective' },
    ]) {
        await page.getByRole('link', { name: destination.name, exact: true }).click();
        await expect(page).toHaveURL(destination.path);
        await expect(page.locator('canvas')).toHaveCount(1);
        expect(await ripple!.evaluate(element => element.isConnected)).toBe(true);
        await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 239, 226)');
        await page.getByRole('link', { name: '← Back to home', exact: true }).click();
        await expect(page).toHaveURL('/');
        await page.goBack();
        await expect(page).toHaveURL(destination.path);
        await page.goForward();
        await expect(page).toHaveURL('/');
        await expect(page.locator('canvas')).toHaveCount(1);
        expect(await ripple!.evaluate(element => element.isConnected)).toBe(true);
    }
});

test('ripple drawing responds to live motion preferences without duplicate layers', async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route => route.fulfill({ json: ['Design systems'] }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.locator('canvas')).toHaveCSS('pointer-events', 'none');
    await page.mouse.click(2, 2);
    await expect.poll(() => page.locator('canvas').evaluate((element: HTMLCanvasElement) => {
        const context = element.getContext('2d');
        if (!context) throw new Error('Ripple drawing context unavailable');
        return context.getImageData(0, 0, element.width, element.height).data.some((value, index) => index % 4 === 3 && value > 0);
    })).toBe(true);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.getByRole('link', { name: 'View all experience', exact: true }).click();
    await expect(page).toHaveURL('/experience');
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('canvas')).toHaveCount(1);
});
