import { expect, test } from '@playwright/test';
import { wcagContrast } from 'culori';
import { ETHOS_ITEMS, ethosAnchorId } from '../../src/lib/ethos';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';

const SELECTED_COLORS = [
    'rgb(228, 237, 219)',
    'rgb(250, 240, 207)',
    'rgb(245, 223, 213)',
];
const PAPER_COLOR = 'rgb(255, 254, 244)';

test.beforeEach(async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route =>
        route.fulfill({ json: ['Design systems', 'Learning science'] }));
});

for (const [index, item] of ETHOS_ITEMS.entries()) {
    test(`homepage phrase opens ${item.title} on canvas`, async ({ page }) => {
        await page.goto('/');
        const phrase = page.getByRole('link', { name: item.title.toLowerCase(), exact: true });
        await expect(phrase).toHaveAttribute('href', `/ethos?highlight=${item.id}`);
        await phrase.click();
        await expect(page).toHaveURL(`/ethos?highlight=${item.id}`);
        const sheet = page.locator(`#${ethosAnchorId(item.id)}`);
        await expect(sheet).toHaveAttribute('data-selected', 'true');
        await expect(sheet).toHaveCSS('background-color', SELECTED_COLORS[index]);
        await expect(sheet.getByRole('heading', { name: item.title, exact: true })).toBeInViewport();
        await expect(sheet.getByText(item.description, { exact: true })).toBeVisible();
        await expect(sheet.getByText(item.walkingTheWalk, { exact: true })).toBeVisible();
        await expect(page.locator('article[data-selected="true"]')).toHaveCount(1);
    });

    test(`direct static arrival and reload preserve ${item.title}`, async ({ page }) => {
        await page.goto(`/ethos?highlight=${item.id}`);
        const sheet = page.locator(`#${ethosAnchorId(item.id)}`);
        await expect(sheet).toHaveCSS('background-color', SELECTED_COLORS[index]);
        await expect(sheet.getByRole('heading', { name: item.title, exact: true })).toBeInViewport();
        await expect(sheet).not.toBeFocused();
        await page.reload();
        await expect(sheet).toHaveCSS('background-color', SELECTED_COLORS[index]);
        await expect(sheet.getByRole('heading', { name: item.title, exact: true })).toBeInViewport();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://thompsontong.com/ethos');
    });
}

test('title links select sheets and history restores or clears selection', async ({ page }) => {
    await page.goto('/ethos');
    await expect(page.locator('article[data-selected="true"]')).toHaveCount(0);
    for (const item of ETHOS_ITEMS) {
        await page.getByRole('link', { name: item.title, exact: true }).click();
        await expect(page).toHaveURL(`/ethos?highlight=${item.id}`);
        await expect(page.locator(`#${ethosAnchorId(item.id)}`)).toHaveAttribute('data-selected', 'true');
    }
    await page.goBack();
    await expect(page.locator(`#${ethosAnchorId(ETHOS_ITEMS[1].id)}`)).toHaveAttribute('data-selected', 'true');
    await page.goForward();
    await expect(page.locator(`#${ethosAnchorId(ETHOS_ITEMS[2].id)}`)).toHaveAttribute('data-selected', 'true');
    await page.goBack();
    await page.goBack();
    await page.goBack();
    await expect(page).toHaveURL('/ethos');
    await expect(page.locator('article[data-selected="true"]')).toHaveCount(0);
    for (const item of ETHOS_ITEMS) {
        await expect(page.locator(`#${ethosAnchorId(item.id)}`)).toHaveCSS('background-color', PAPER_COLOR);
    }
});

test('keyboard selection focuses the destination with a visible focus indicator', async ({ page }) => {
    await page.goto('/ethos');
    const link = page.getByRole('link', { name: 'Continuous Learning', exact: true });
    await link.focus();
    await page.keyboard.press('Enter');
    const sheet = page.locator('#ethos-continuous-learning');
    await expect(sheet).toBeFocused();
    await expect(sheet).toHaveAttribute('data-selected', 'true');
    await expect(sheet).toHaveCSS('outline-style', 'solid');
    await expect(sheet).toHaveCSS('outline-width', '2px');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
});

test('keyboard arrival from the homepage focuses the destination sheet', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'impactful purpose', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/ethos?highlight=impactful-purpose');
    await expect(page.locator('#ethos-impactful-purpose')).toBeFocused();
    await expect(page.locator('#ethos-impactful-purpose')).toHaveCSS('outline-style', 'solid');
});

test('modifier clicks open native links in a new tab without selecting the source page', async ({ page, context }) => {
    await page.goto('/ethos');
    const newPage = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Impactful Purpose', exact: true }).click({ modifiers: ['ControlOrMeta'] });
    const destination = await newPage;
    await destination.waitForLoadState();
    await expect(destination).toHaveURL('/ethos?highlight=impactful-purpose');
    await expect(page).toHaveURL('/ethos');
    await expect(page.locator('article[data-selected="true"]')).toHaveCount(0);
    await destination.close();
});

test('selection replays its lift once without creating a history entry for the same target', async ({ page }) => {
    await page.goto('/ethos?highlight=global-perspective');
    const sheet = page.locator('#ethos-global-perspective');
    await expect(sheet).toHaveAttribute('data-selected', 'true');
    await expect.poll(() => sheet.evaluate(element => element.getAnimations().length)).toBe(0);
    const historyLength = await page.evaluate(() => history.length);
    // Native activation avoids Playwright waiting for an animated target to settle before inspection.
    await sheet.getByRole('link').evaluate((link: HTMLAnchorElement) => link.click());
    await expect.poll(() => sheet.evaluate(element => element.getAnimations().length)).toBeGreaterThan(0);
    await expect.poll(() => sheet.evaluate(element => element.getAnimations().length)).toBe(0);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test('all content stays exposed, with neutral paper for unknown targets and no prototype controls', async ({ page }) => {
    await page.goto('/ethos?highlight=unknown');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ethos.');
    await expect(page.locator('article')).toHaveCount(3);
    await expect(page.getByText('In practice', { exact: true })).toHaveCount(3);
    await expect(page.locator('article[data-selected="true"]')).toHaveCount(0);
    await expect(page.getByText(/03 principles|Canvas study|Loose sheets|Walking the walk/)).toHaveCount(0);
    await expect(page.locator('details, .drag-handle, [data-concept]')).toHaveCount(0);
    for (const item of ETHOS_ITEMS) {
        const sheet = page.locator(`#${ethosAnchorId(item.id)}`);
        await expect(sheet.getByText(item.description, { exact: true })).toBeVisible();
        await expect(sheet.getByText(item.walkingTheWalk, { exact: true })).toBeVisible();
        await expect(sheet).toHaveCSS('background-color', PAPER_COLOR);
        await expect(sheet.locator('img')).toHaveAttribute('alt', '');
        await expect.poll(() => sheet.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    }
});

test('selected text keeps readable contrast without decorative selection outlines', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ethos');
    for (const [index, item] of ETHOS_ITEMS.entries()) {
        await page.getByRole('link', { name: item.title, exact: true }).click();
        const sheet = page.locator(`#${ethosAnchorId(item.id)}`);
        await expect(sheet).toHaveCSS('background-color', SELECTED_COLORS[index]);
        const colors = await sheet.evaluate(element => ({
            background: getComputedStyle(element).backgroundColor,
            text: Array.from(element.querySelectorAll('p, h2, .field-label, .note-number')).map(node => getComputedStyle(node).color),
            after: getComputedStyle(element, '::after').content,
            outlineStyle: getComputedStyle(element).outlineStyle,
        }));
        for (const color of colors.text) expect(wcagContrast(color, colors.background)).toBeGreaterThanOrEqual(4.5);
        expect(colors.after).toBe('none');
        expect(colors.outlineStyle).toBe('none');
        for (const other of ETHOS_ITEMS.filter(candidate => candidate.id !== item.id)) {
            await expect(page.locator(`#${ethosAnchorId(other.id)}`)).toHaveCSS('background-color', PAPER_COLOR);
        }
    }
});

test('reduced motion suppresses movement and transitions, including live preference changes', async ({ page }) => {
    await page.goto('/ethos');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('link', { name: 'Impactful Purpose', exact: true }).click();
    const sheet = page.locator('#ethos-impactful-purpose');
    await expect(sheet).toHaveAttribute('data-selected', 'true');
    expect(await sheet.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
    await expect(sheet).toHaveCSS('transition-duration', '0s');
    await expect(sheet).toHaveCSS('translate', 'none');
});

test('touch selection gives feedback without dragging or hiding content', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4179/ethos');
    await page.getByRole('link', { name: 'Continuous Learning', exact: true }).tap();
    const sheet = page.locator('#ethos-continuous-learning');
    await expect(sheet).toHaveAttribute('data-selected', 'true');
    await expect(sheet).toHaveCSS('background-color', SELECTED_COLORS[1]);
    await expect(sheet.getByText(ETHOS_ITEMS[1].walkingTheWalk, { exact: true })).toBeVisible();
    await expect(sheet).toHaveAttribute('tabindex', '-1');
    await context.close();
});

test('static HTML exposes every paragraph before hydration and terminal ethos still works', async ({ request, page }) => {
    const response = await request.get('/ethos');
    expect(response.ok()).toBe(true);
    const html = await response.text();
    for (const item of ETHOS_ITEMS) {
        expect(html).toContain(item.description);
        expect(html).toContain(item.walkingTheWalk);
    }
    await page.goto('/terminal/ethos?highlight=continuous-learning&from=canvas');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('ETHOS');
    await expect(page.locator('#ethos-continuous-learning')).toHaveAttribute('data-highlighted', 'true');
    await expect(page.getByText(ETHOS_ITEMS[1].description, { exact: true })).toBeVisible();
});
