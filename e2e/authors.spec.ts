import { test, expect } from '@playwright/test';

test.describe('Author page without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('shows the bio, the avatar with alt text and the author posts', async ({ page }) => {
		const response = await page.goto('/authors/jesssullivan');
		expect(response?.status()).toBe(200);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jess Sullivan');
		await expect(page.locator('[data-author-bio]')).toHaveText('Full stack engineer, musician, birdwatcher.');
		const avatar = page.locator('[data-author-header] img');
		await expect(avatar).toHaveAttribute('alt', 'Jess Sullivan');
		await expect(avatar).toHaveAttribute('width', '96');
		expect(await page.locator('[data-author-posts] li').count()).toBeGreaterThan(50);
	});
});

test.describe('Bylines on Jess-only posts', () => {
	test('a post credited to Jess alone shows no byline and one Person author', async ({ page }) => {
		await page.goto('/blog/vegan-snickerdoodles');
		await expect(page.locator('[data-byline]')).toHaveCount(0);
		await expect(page.locator('meta[property="article:author"]')).toHaveAttribute('content', 'Jess Sullivan');
		const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
		const posting = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'BlogPosting');
		expect(posting.author).toEqual({
			'@type': 'Person',
			name: 'Jess Sullivan',
			url: 'https://github.com/Jesssullivan',
		});
	});
});

test.describe('The unpublished bread draft', () => {
	test('is not in the sitemap or the feeds', async ({ request }) => {
		for (const path of ['/sitemap.xml', '/feed.xml', '/feed.json', '/blog/tag/baking/feed.xml']) {
			const body = await (await request.get(path)).text();
			expect(body, path).not.toContain('braided-onion-bread');
		}
	});

	test('has no author page for Kitpip yet', async ({ request }) => {
		const sitemap = await (await request.get('/sitemap.xml')).text();
		expect(sitemap).toContain('/authors/jesssullivan</loc>');
		expect(sitemap).not.toContain('/authors/kitpip');
	});
});
