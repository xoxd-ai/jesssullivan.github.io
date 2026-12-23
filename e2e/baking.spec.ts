import { test, expect } from '@playwright/test';

test.describe('Baking section', () => {
	test('lists baking posts with the gingersnaps', async ({ page }) => {
		await page.goto('/baking');
		await expect(page).toHaveTitle('Baking | transscendsurvival.org');
		await expect(page.getByRole('heading', { name: 'Baking', level: 1 })).toBeVisible();
		const list = page.getByRole('list', { name: 'Baking posts' });
		await expect(list.locator('a[href="/blog/gingersnap-cookies"]')).toBeVisible();
	});

	test('links the baking feed', async ({ page }) => {
		await page.goto('/baking');
		await expect(page.locator('a[href="/blog/tag/baking/feed.xml"]')).toBeVisible();
	});

	test('the nav reaches it', async ({ page }) => {
		await page.goto('/');
		await page.locator('nav a[href="/baking"]').first().click();
		await page.waitForURL(/\/baking/, { waitUntil: 'domcontentloaded' });
		await expect(page.getByRole('heading', { name: 'Baking', level: 1 })).toBeVisible();
	});
});
