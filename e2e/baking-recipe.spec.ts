import { test, expect } from '@playwright/test';

const POST = '/blog/vegan-snickerdoodles';

test.describe('Recipe card', () => {
	test('doubles the flour from the keyboard and says so', async ({ page }) => {
		await page.goto(POST);
		const card = page.locator('section.recipe-card');
		const flourRow = card.locator('tr', { hasText: 'unbleached white flour' });
		await expect(flourRow).toContainText('3 cups');

		const single = card.getByRole('radio', { name: 'Single' });
		await expect(single).toBeChecked();
		await single.focus();
		await page.keyboard.press('ArrowRight');
		await expect(card.getByRole('radio', { name: 'Double' })).toBeChecked();

		await expect(flourRow).toContainText('6 cups');
		await expect(flourRow).toContainText('720 g');
		await expect(card.locator('[aria-live="polite"]')).toHaveText('Showing a double batch, about 60 cookies.');
		await expect(card.getByRole('note', { name: 'Notes on scaling' })).toContainText('Leavening');
	});

	test('shows a focus ring on the batch badge the keyboard reaches', async ({ page }) => {
		await page.goto(POST);
		const card = page.locator('section.recipe-card');
		const single = card.getByRole('radio', { name: 'Single' });
		await single.focus();
		await page.keyboard.press('ArrowRight');
		const badge = card.locator('label.badge', { hasText: 'Double' });
		await expect(card.getByRole('radio', { name: 'Double' })).toBeFocused();
		const outline = await badge.evaluate((el) => {
			const s = getComputedStyle(el);
			return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
		});
		expect(outline.style).not.toBe('none');
		expect(outline.width).toBeGreaterThanOrEqual(2);
	});

	test('emits one Recipe JSON-LD object beside the BlogPosting', async ({ page }) => {
		await page.goto(POST);
		const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
		const types = blocks.map((b) => (JSON.parse(b) as { '@type': string })['@type']);
		expect(types.filter((t) => t === 'Recipe')).toHaveLength(1);
		expect(types).toContain('BlogPosting');
	});

	test('the gingersnap post gets no Recipe JSON-LD', async ({ page }) => {
		await page.goto('/blog/gingersnap-cookies');
		const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
		expect(blocks.some((b) => b.includes('"@type":"Recipe"'))).toBe(false);
	});

	test('/baking lists the snickerdoodles with the yield', async ({ page }) => {
		await page.goto('/baking');
		const item = page.getByRole('list', { name: 'Baking posts' }).locator('li', { hasText: 'Snickerdoodles' });
		await expect(item).toContainText('Makes about 30 cookies.');
	});
});

test.describe('Recipe card without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('shows the base batch and hides the controls', async ({ page }) => {
		await page.goto(POST);
		const card = page.locator('section.recipe-card');
		await expect(card.locator('tr', { hasText: 'unbleached white flour' })).toContainText('3 cups');
		await expect(card.locator('[data-recipe-controls]')).toBeHidden();
		await expect(card.locator('[data-recipe-source]')).toContainText('Closest published version');
	});
});
