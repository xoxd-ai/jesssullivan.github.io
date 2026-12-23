import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import GlueScaler from './GlueScaler.svelte';
import GlueScalerPinch from './GlueScalerPinch.svelte';

// Server renders at main c2521321, before WeightScaler took G_PER_OZ from
// @blog/recipe-core. Set RECORD_RECIPE_FIXTURE=1 to rewrite them.
const cases = [
	['glue-scaler.main.html', GlueScaler],
	['glue-scaler-pinch.main.html', GlueScalerPinch],
] as const;

describe('WeightScaler', () => {
	for (const [name, component] of cases) {
		it(`renders ${name.replace('.main.html', '')} exactly as before the package`, () => {
			const fixture = fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url));
			const { body } = render(component);
			if (process.env.RECORD_RECIPE_FIXTURE === '1') writeFileSync(fixture, body);
			expect(body).toBe(readFileSync(fixture, 'utf8'));
		});
	}
});
