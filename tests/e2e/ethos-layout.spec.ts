import { expect, test } from '@playwright/test';
import { ETHOS_ITEMS, ethosAnchorId } from '../../src/lib/ethos';

for (const width of [320, 390, 768, 1099, 1100, 1280, 1512, 1920]) {
    test(`sheets remain readable and separate at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1100 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/ethos?highlight=continuous-learning');
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('#ethos-continuous-learning')).toHaveAttribute('data-selected', 'true');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        const rectangles = await page.locator('article').evaluateAll(sheets => sheets.map(sheet => {
            const rectangle = sheet.getBoundingClientRect();
            return { left: rectangle.left, right: rectangle.right, top: rectangle.top, bottom: rectangle.bottom };
        }));
        expect(rectangles).toHaveLength(3);
        for (let index = 0; index < rectangles.length - 1; index++) {
            if (width >= 1100) expect(rectangles[index].right).toBeLessThan(rectangles[index + 1].left);
            else expect(rectangles[index].bottom).toBeLessThan(rectangles[index + 1].top);
        }
        for (const item of ETHOS_ITEMS) {
            const sheet = page.locator(`#${ethosAnchorId(item.id)}`);
            await expect(sheet.getByText(item.description, { exact: true })).toBeVisible();
            await expect(sheet.getByText(item.walkingTheWalk, { exact: true })).toBeVisible();
            const textFits = await sheet.locator('p').evaluateAll(paragraphs => paragraphs.every(paragraph =>
                paragraph.scrollWidth <= paragraph.clientWidth && paragraph.scrollHeight <= paragraph.clientHeight));
            expect(textFits).toBe(true);
        }
        await expect(page.getByRole('heading', { name: 'Continuous Learning', exact: true })).toBeInViewport();
    });
}
