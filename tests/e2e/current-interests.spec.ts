import { expect, test } from '@playwright/test';
import { RND_API_ENDPOINT } from '../../src/lib/current-interests/constants';

test('current interests show loading, error, retry, and cached content after reentry', async ({ page }) => {
    let releaseFailure: () => void = () => { throw new Error('Request has not started'); };
    const failureGate = new Promise<void>(resolve => { releaseFailure = resolve; });
    let shouldFail = true;
    await page.route(RND_API_ENDPOINT, async route => {
        if (shouldFail) {
            await failureGate;
            await route.fulfill({ status: 503, body: 'Unavailable' });
            return;
        }
        await route.fulfill({ json: ['Design systems', 'Learning science'] });
    });
    await page.goto('/');
    await expect(page.getByRole('status')).toHaveText('Loading current interests…');
    releaseFailure();
    await expect(page.getByRole('status')).toHaveText('Current interests unavailable.');
    const retry = page.getByRole('button', { name: 'Retry', exact: true });
    shouldFail = false;
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Design systems', { exact: true })).toBeVisible();
    await expect(page.getByText('Learning science', { exact: true })).toBeVisible();
    await expect(retry).toHaveCount(0);
    await page.getByRole('link', { name: 'View all experience', exact: true }).click();
    await expect(page).toHaveURL('/experience');
    shouldFail = true;
    const refresh = page.waitForResponse(response => response.url() === RND_API_ENDPOINT && response.status() === 503);
    await page.goBack();
    await refresh;
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Design systems', { exact: true })).toBeVisible();
    await expect(page.getByText('Learning science', { exact: true })).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0);
    await expect(retry).toHaveCount(0);
});
