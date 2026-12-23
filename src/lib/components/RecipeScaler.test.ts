import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import GingersnapScaler from './GingersnapScaler.svelte';
import RecipeScaler from './RecipeScaler.svelte';

// The server render of GingersnapScaler at main c2521321, before RecipeScaler
// moved onto @blog/recipe-core. Set RECORD_RECIPE_FIXTURE=1 to rewrite it.
const fixture = fileURLToPath(new URL('./__fixtures__/gingersnap-scaler.main.html', import.meta.url));

describe('RecipeScaler', () => {
	it('renders the gingersnap scaler exactly as it did before the package', () => {
		const { body } = render(GingersnapScaler);
		if (process.env.RECORD_RECIPE_FIXTURE === '1') writeFileSync(fixture, body);
		expect(body).toBe(readFileSync(fixture, 'utf8'));
	});

	it('renders an item that repeats across groups without a duplicate key error', () => {
		const { body } = render(RecipeScaler, {
			props: {
				ingredients: [
					{ qty: 1.5, unit: 'cups', item: 'granulated white sugar', grams: 297 },
					{ qty: 0.25, unit: 'cup', item: 'granulated white sugar', grams: 50, group: 'coating' },
				],
			},
		});
		expect(body.match(/granulated white sugar/g)?.length).toBe(2);
	});
});
