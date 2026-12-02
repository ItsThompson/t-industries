import { expect, test } from '@playwright/test';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';
import { highlights, experienceAnchorId } from '../../src/lib/experiences';

test.beforeEach(async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route =>
        route.fulfill({ json: ['Design systems', 'Learning science'] }));
});

test('name is a highlighted toggle in the two-line heading without a link or tooltip', async ({ page }) => {
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1 });
    const toggle = heading.getByRole('button', { name: 'Thompson Tong', exact: true });
    await expect(heading.locator('span').first()).toHaveText('Hi, my name is');
    await expect(toggle).toHaveClass(/highlight-band/);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(heading.locator('a, [aria-describedby]')).toHaveCount(0);
    await expect(page.locator('.home-content')).toBeVisible();
});

test('home retains biography, work summaries, projects, interests, and social destinations', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Design systems', { exact: true })).toBeVisible();
    await expect(page.getByText('Learning science', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /different cities across/ })).toHaveAttribute('href', '/places');
    await expect(page.getByRole('link', { name: 'View all experience' })).toHaveAttribute('href', '/experience');
    for (const experience of highlights()) {
        const entry = page.locator(`#${experienceAnchorId(experience.id)}`);
        await expect(entry.getByRole('heading')).toHaveText(experience.company);
        await expect(entry.locator('.work-summary')).toHaveText(experience.highlightSummary);
    }
    const projects = page.locator('.project-link');
    expect(await projects.count()).toBeGreaterThan(0);
    expect(await projects.count()).toBeLessThanOrEqual(6);
    for (const project of await projects.all()) {
        await expect(project).toHaveAttribute('href', /^https?:\/\//);
        await expect(project).toHaveAttribute('target', '_blank');
        await expect(project).toHaveAttribute('rel', 'noopener noreferrer');
    }
    for (const social of [
        { name: 'GitHub', href: 'https://github.com/ItsThompson' },
        { name: 'LinkedIn', href: 'https://www.linkedin.com/in/thompsontong' },
    ]) {
        const link = page.getByRole('link', { name: social.name, exact: true });
        await expect(link).toHaveAttribute('href', social.href);
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        await expect.poll(() => link.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    }
});

for (const width of [320, 390, 768, 1024, 1440]) {
    test(`home content and artwork fit at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
        await expect(page.getByText('click me', { exact: true })).toBeInViewport();
        const hintArrow = page.locator('.name-hint img');
        await expect(hintArrow).toHaveAttribute('src', /\/name-hint-arrow\.svg$/);
        await expect(hintArrow).toBeInViewport();
        await expect.poll(() => hintArrow.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
        await expect(page.locator('.opening-objects .decoration')).toHaveCount(0);
        await expect(page.locator('.margin-objects')).toHaveCSS('margin-top', '0px');
        if (width <= 1080) await expect(page.locator('.margin-objects')).toHaveCSS('height', '0px');
        await page.getByRole('button', { name: 'Thompson Tong', exact: true }).click();
        const decorations = page.locator('.decoration');
        await expect(decorations).toHaveCount(10);
        for (const decoration of await decorations.all()) {
            await decoration.scrollIntoViewIfNeeded();
            await expect.poll(() => decoration.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
        }
        const contentFits = await page.locator('.body-copy, .work-summary').evaluateAll(elements => elements.every(element => element.scrollWidth <= element.clientWidth));
        expect(contentFits).toBe(true);
    });
}
