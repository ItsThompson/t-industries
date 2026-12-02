import { expect, test } from '@playwright/test';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';
import { highlights, experienceAnchorId } from '../../src/lib/experiences';

const workPhrases = [
    { id: 'amazon', name: 'placement at Amazon' },
    { id: 'msd', name: 'LLMOps at MSD' },
    { id: 'criisp', name: 'programming research assistant for CRIISP' },
];

test.beforeEach(async ({ page }) => {
    await page.route(RND_API_ENDPOINT, route => route.fulfill({ json: ['Design systems'] }));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
});

for (const phrase of workPhrases) {
    for (const activation of ['pointer', 'keyboard']) {
        test(`${activation} work link reaches ${phrase.id} with an arrow or native hash`, async ({ page }) => {
            const link = page.getByRole('link', { name: phrase.name, exact: true });
            const entry = page.locator(`#${experienceAnchorId(phrase.id)}`);
            const arrow = page.locator('[data-decoration-page] > svg > g');
            const stroke = arrow.locator('path').first();
            await expect(link).toHaveAttribute('href', `#${experienceAnchorId(phrase.id)}`);
            if (activation === 'keyboard') {
                await link.focus();
                await page.keyboard.press('Enter');
            } else {
                await link.click();
            }
            if (page.viewportSize()!.width >= 1024) {
                await expect(page).toHaveURL('/');
                await expect(arrow).toHaveAttribute('opacity', '1');
                await expect(stroke).toHaveAttribute('d', /^M/);
                await expect(arrow.locator('path').last()).toHaveAttribute('opacity', '1');
                await expect(entry).not.toHaveClass(/marked/);
                if (activation === 'keyboard') await expect(entry).toBeFocused();
                await page.keyboard.press('Escape');
                await expect(arrow).toHaveAttribute('opacity', '0');
                await expect(stroke).toHaveAttribute('d', '');
                if (activation === 'keyboard') await expect(link).toBeFocused();
            } else {
                await expect(page).toHaveURL(`/#${experienceAnchorId(phrase.id)}`);
                await expect(entry).toHaveClass(/marked/);
                await expect(entry).toBeInViewport();
                await expect(arrow).toHaveAttribute('opacity', '0');
            }
        });
    }
}

test('modifier activation preserves native new-tab navigation without drawing in the source', async ({ page, context }) => {
    const newPage = context.waitForEvent('page');
    await page.getByRole('link', { name: 'placement at Amazon', exact: true }).click({ modifiers: ['ControlOrMeta'] });
    const destination = await newPage;
    await destination.waitForLoadState();
    await expect(destination).toHaveURL('/#experience-amazon');
    await expect(destination.locator('#experience-amazon')).toHaveClass(/marked/);
    await expect(page).toHaveURL('/');
    await expect(page.locator('article.marked')).toHaveCount(0);
    await expect(page.locator('[data-decoration-page] > svg > g')).toHaveAttribute('opacity', '0');
    await destination.close();
});

test('live reduced-motion preference uses the native hash fallback', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('link', { name: 'LLMOps at MSD', exact: true }).click();
    await expect(page).toHaveURL('/#experience-msd');
    await expect(page.locator('#experience-msd')).toHaveClass(/marked/);
    await expect(page.locator('#experience-msd')).toBeInViewport();
    await expect(page.locator('[data-decoration-page] > svg > g')).toHaveAttribute('opacity', '0');
});

for (const experience of highlights()) {
    test(`direct hash arrival marks ${experience.id} without drawing`, async ({ page }) => {
        await page.goto('about:blank');
        await page.goto(`/#${experienceAnchorId(experience.id)}`);
        const entry = page.locator(`#${experienceAnchorId(experience.id)}`);
        await expect(entry).toHaveClass(/marked/);
        await expect(entry).toBeInViewport();
        await expect(page.locator('article.marked')).toHaveCount(1);
        await expect(page.locator('[data-decoration-page] > svg > g')).toHaveAttribute('opacity', '0');
    });
}
