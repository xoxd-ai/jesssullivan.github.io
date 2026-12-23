import { describe, expect, it } from 'vitest';
import { bakersPercent, defineRecipe, scaleRecipe } from '../src/index';

describe('bakersPercent', () => {
	const dough = defineRecipe({
		slug: 'test-bread',
		name: 'Test bread',
		kind: 'bread',
		yield: { amount: 1, unit: 'loaf' },
		source: { kind: 'original' },
		steps: ['Mix.', 'Bake.'],
		ingredients: [
			{ qty: 500, unit: 'g', item: 'bread flour', role: 'flour' },
			{ qty: 325, unit: 'g', item: 'water' },
			{ qty: 10, unit: 'g', item: 'salt' },
		],
	});

	it('puts total flour at 100 percent', () => {
		const pct = bakersPercent(scaleRecipe(dough, 1).rows);
		expect(pct[0]?.percent).toBe(100);
		expect(pct[1]?.percent).toBe(65);
		expect(pct[2]?.percent).toBe(2);
	});

	it('does not change with the batch size', () => {
		const pct = bakersPercent(scaleRecipe(dough, 3).rows);
		expect(pct[1]?.percent).toBe(65);
	});

	it('returns nothing without a flour row', () => {
		expect(bakersPercent([])).toEqual([]);
	});
});
