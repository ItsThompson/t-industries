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

test('portrait resizes with the viewport between 120px and 200px without reloading', async ({ page }) => {
    await page.goto('/');
    const portrait = page.getByRole('img', { name: 'Thompson Tong', exact: true });

    for (const width of [320, 600, 720, 768, 1000, 1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const expectedSize = Math.min(200, Math.max(120, width * 0.2));
        await expect.poll(async () => (await portrait.boundingBox())?.width).toBeCloseTo(expectedSize, 1);
        const bounds = (await portrait.boundingBox())!;
        expect(bounds.height).toBeCloseTo(expectedSize, 1);
        await expect(portrait).toHaveCSS('border-radius', '50%');
    }
});

test('name hint stays clear of the biography and moves above-right on wider screens', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    for (const width of [320, 390, 600, 720, 721, 768, 1024, 1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const hint = (await page.locator('.name-hint').boundingBox())!;
        const toggle = (await page.getByRole('button', { name: 'Thompson Tong', exact: true }).boundingBox())!;
        const biography = (await page.locator('.home-text .body-copy').first().boundingBox())!;

        expect(hint.x, `hint left edge at ${width}px`).toBeGreaterThanOrEqual(0);
        expect(hint.x + hint.width, `hint right edge at ${width}px`).toBeLessThanOrEqual(width);
        expect(biography.y - hint.y - hint.height, `gap before biography at ${width}px`).toBeGreaterThanOrEqual(16);
        if (width > 720) {
            const label = (await page.getByText('click me', { exact: true }).boundingBox())!;
            const arrow = (await page.locator('.name-hint img').boundingBox())!;
            expect(label.x, `label is right of name at ${width}px`).toBeGreaterThan(toggle.x + toggle.width);
            expect(label.y + label.height, `label is above name at ${width}px`).toBeLessThan(toggle.y);
            expect(arrow.x, `arrow reaches name horizontally at ${width}px`).toBeLessThan(toggle.x + toggle.width);
            expect(arrow.y + arrow.height, `arrow reaches name vertically at ${width}px`).toBeGreaterThan(toggle.y);
        } else {
            expect(hint.y, `hint is below name at ${width}px`).toBeGreaterThan(toggle.y + toggle.height);
        }
    }
});

for (const width of [320, 390, 768, 1024, 1440]) {
    test(`home content and artwork fit at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        const heading = page.getByRole('heading', { level: 1 });
        const portrait = page.getByRole('img', { name: 'Thompson Tong', exact: true });
        await expect(heading).toBeInViewport();
        await expect(portrait).toBeVisible();
        await expect(portrait).toHaveCSS('border-radius', '50%');
        await expect(portrait).toHaveCSS('object-fit', 'cover');
        const portraitBox = (await portrait.boundingBox())!;
        const expectedPortraitSize = Math.min(200, Math.max(120, width * 0.2));
        expect(portraitBox.width).toBeCloseTo(expectedPortraitSize, 1);
        expect(portraitBox.height).toBeCloseTo(expectedPortraitSize, 1);
        const headingBox = (await heading.boundingBox())!;
        expect(headingBox.y - portraitBox.y - portraitBox.height).toBeCloseTo(16, 0);
        expect(portraitBox.x + portraitBox.width / 2).toBeCloseTo(headingBox.x + headingBox.width / 2, 0);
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
        await expect(portrait).toBeVisible();
        expect(await portrait.boundingBox()).toEqual(portraitBox);
        const headphones = page.locator('.margin-objects .headphones');
        await expect(headphones).toHaveCount(1);
        if (width > 1080) {
            const headphonesBox = (await headphones.boundingBox())!;
            const contentBox = (await page.locator('.home-content').boundingBox())!;
            expect(headphonesBox.x).toBeGreaterThan(contentBox.x + contentBox.width);
        }
        const marginRow = page.locator('.margin-objects-content');
        if (width <= 1080) {
            const rowBox = (await marginRow.boundingBox())!;
            expect(rowBox.width).toBeLessThanOrEqual(width);
            for (const drawing of await marginRow.locator('.decoration').all()) {
                const drawingBox = (await drawing.boundingBox())!;
                expect(drawingBox.x).toBeGreaterThanOrEqual(rowBox.x);
                expect(drawingBox.x + drawingBox.width).toBeLessThanOrEqual(rowBox.x + rowBox.width);
            }
        }
        for (const decoration of await page.locator('.opening-objects .decoration').all()) {
            const drawingBox = (await decoration.boundingBox())!;
            const overlapsPortrait = drawingBox.x < portraitBox.x + portraitBox.width &&
                drawingBox.x + drawingBox.width > portraitBox.x &&
                drawingBox.y < portraitBox.y + portraitBox.height &&
                drawingBox.y + drawingBox.height > portraitBox.y;
            expect(overlapsPortrait).toBe(false);
        }
        for (const decoration of await decorations.all()) {
            await decoration.scrollIntoViewIfNeeded();
            await expect.poll(() => decoration.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
        }
        const contentFits = await page.locator('.body-copy, .work-summary').evaluateAll(elements => elements.every(element => element.scrollWidth <= element.clientWidth));
        expect(contentFits).toBe(true);
    });
}
