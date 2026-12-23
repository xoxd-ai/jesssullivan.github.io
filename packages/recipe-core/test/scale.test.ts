import { describe, expect, it } from 'vitest';
import {
	G_PER_OZ,
	batchTotalGrams,
	defineRecipe,
	formatAmount,
	gramsToOz,
	scaleGrams,
	scaleRecipe,
	type RecipeInput,
} from '../src/index';

const base: RecipeInput = {
	slug: 'test-cookies',
	name: 'Test cookies',
	kind: 'cookie',
	yield: { amount: 30, unit: 'cookies' },
	oven: { f: 300 },
	source: { kind: 'original' },
	steps: ['Mix.', 'Bake.'],
	ingredients: [
		{ qty: 1.5, unit: 'cups', item: 'granulated white sugar', density: 'granulated-sugar' },
		{ qty: 1, unit: 'tsp', item: 'baking powder', density: 'baking-powder', role: 'leavening' },
		{ qty: 4, unit: 'tbsp', item: 'granulated white sugar', density: 'granulated-sugar', group: 'coating' },
		{ qty: 2, unit: 'tbsp', item: 'water', grams: 30 },
	],
};

describe('scaleRecipe', () => {
	it('keeps row keys unique when an item repeats across groups', () => {
		const scaled = scaleRecipe(defineRecipe(base), 1);
		const keys = scaled.rows.map((r) => r.key);
		expect(new Set(keys).size).toBe(keys.length);
	});

	it('scales volume, grams and yield', () => {
		const scaled = scaleRecipe(defineRecipe(base), 2);
		expect(scaled.rows[0]?.us).toBe('3 cups');
		expect(scaled.rows[0]?.grams).toBeCloseTo(594, 0);
		expect(scaled.rows[0]?.gramsApprox).toBe(true);
		expect(scaled.rows[2]?.us).toBe('½ cup');
		expect(scaled.yieldAmount).toBe(60);
	});

	it('reads the base batch in the written units', () => {
		const scaled = scaleRecipe(defineRecipe(base), 1);
		expect(scaled.rows[2]?.us).toBe('4 tbsp');
		expect(scaled.rows[0]?.us).toBe('1½ cups');
	});

	it('lets given grams win over the table', () => {
		const scaled = scaleRecipe(defineRecipe(base), 1);
		expect(scaled.rows[3]?.grams).toBe(30);
		expect(scaled.rows[3]?.gramsApprox).toBe(false);
	});

	it('warns about leavening at x2 and not at x1', () => {
		const ids = (f: number) => scaleRecipe(defineRecipe(base), f).warnings.map((w) => w.id);
		expect(ids(1)).toEqual([]);
		expect(ids(2)).toContain('leavening');
		expect(ids(2)).toContain('bake-time');
	});

	it('refuses a factor that is not positive', () => {
		expect(() => scaleRecipe(defineRecipe(base), 0)).toThrow(/positive/);
	});
});

describe('by-weight helpers carried over from tinyland-goo', () => {
	it('uses the international avoirdupois ounce', () => {
		expect(G_PER_OZ).toBe(28.349523125);
	});

	it('scales base-batch grams by the factor', () => {
		expect(scaleGrams(100, 5)).toBe(500);
		expect(scaleGrams(92, 1)).toBe(92);
		expect(scaleGrams(0, 4.54)).toBe(0);
	});

	it('converts grams to ounces', () => {
		expect(gramsToOz(G_PER_OZ)).toBe(1);
		expect(gramsToOz(0)).toBe(0);
	});

	it('sums then scales the ingredient batch', () => {
		const ingredients = [
			{ item: 'paraffin', grams: 18, role: 'base' },
			{ item: 'micro', grams: 3, role: 'flex' },
		];
		expect(batchTotalGrams(ingredients, 1)).toBe(21);
		expect(batchTotalGrams(ingredients, 2)).toBe(42);
		expect(batchTotalGrams([], 5)).toBe(0);
	});

	it('formats grams to 2 dp and ounces to 3 dp', () => {
		expect(formatAmount(92, 1, 'g')).toBe('92.00');
		expect(formatAmount(92, 5, 'g')).toBe('460.00');
		expect(formatAmount(G_PER_OZ, 1, 'oz')).toBe('1.000');
		expect(formatAmount(100, 1, 'oz')).toBe('3.527');
	});
});
