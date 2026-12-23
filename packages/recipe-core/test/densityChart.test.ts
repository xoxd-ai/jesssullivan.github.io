import { describe, expect, it } from 'vitest';
import { DENSITY, toTsp, type VolumeUnit } from '../src/index';

// Each density row against its chart line. The table below is copied from the
// cited charts, so a changed gram figure, measure or chart line fails here.
const CHART: Record<string, [number, VolumeUnit, number, string]> = {
	'all-purpose-flour': [1, 'cup', 120, 'All-Purpose Flour, 1 cup, 120 g'],
	'bread-flour': [1, 'cup', 120, 'Bread Flour, 1 cup, 120 g'],
	'granulated-sugar': [1, 'cup', 198, 'Sugar (granulated white), 1 cup, 198 g'],
	'brown-sugar-packed': [1, 'cup', 213, 'Brown sugar (dark or light, packed), 1 cup, 213 g'],
	butter: [0.5, 'cup', 113, 'Butter, 8 tablespoons (1/2 cup), 113 g'],
	margarine: [0.5, 'cup', 113, 'Butter, 8 tablespoons (1/2 cup), 113 g'],
	milk: [1, 'cup', 227, 'Milk (fresh), 1 cup, 227 g'],
	'soy-milk': [1, 'cup', 227, 'Milk (fresh), 1 cup, 227 g'],
	water: [1, 'cup', 227, 'Water, 1 cup, 227 g'],
	molasses: [0.25, 'cup', 85, 'Molasses, 1/4 cup, 85 g'],
	'olive-oil': [0.25, 'cup', 50, 'Olive oil, 1/4 cup, 50 g'],
	cornstarch: [0.25, 'cup', 28, 'Cornstarch, 1/4 cup, 28 g'],
	'tapioca-starch': [1, 'cup', 113, 'Tapioca starch or flour, 1 cup, 113 g'],
	'vanilla-extract': [1, 'tbsp', 14, 'Vanilla Extract, 1 tablespoon, 14 g'],
	'table-salt': [1, 'tbsp', 18, 'Salt (table), 1 tablespoon, 18 g'],
	'baking-powder': [1, 'tsp', 4, 'Baking powder, 1 teaspoon, 4 g'],
	'baking-soda': [0.5, 'tsp', 3, 'Baking soda, 1/2 teaspoon, 3 g'],
	'cocoa-unsweetened': [0.5, 'cup', 42, 'Cocoa (unsweetened), 1/2 cup, 42 g'],
	'onion-diced': [1, 'cup', 142, 'Onions (fresh, diced), 1 cup, 142 g'],
	'instant-yeast': [2.25, 'tsp', 7, 'Yeast (instant), 2 1/4 teaspoons, 7 g'],
	'cinnamon-ground': [1, 'tbsp', 7.8, 'Spices, cinnamon, ground, 1 tbsp, 7.8 g'],
};

const WORD_UNIT: Record<string, VolumeUnit> = {
	cup: 'cup',
	cups: 'cup',
	tablespoon: 'tbsp',
	tablespoons: 'tbsp',
	tbsp: 'tbsp',
	teaspoon: 'tsp',
	teaspoons: 'tsp',
	tsp: 'tsp',
};

/** Read "2 1/4 teaspoons" or "1/2 cup" or "8 tablespoons" out of a chart line, in teaspoons. */
function chartTsp(line: string): number {
	const m = line.match(/(\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?) (cups?|tablespoons?|teaspoons?|tbsp|tsp)\b/);
	if (!m) throw new Error(`no measure in "${line}"`);
	const qty = m[1]
		.split(' ')
		.map((part) => (part.includes('/') ? Number(part.split('/')[0]) / Number(part.split('/')[1]) : Number(part)))
		.reduce((a, b) => a + b, 0);
	return toTsp(qty, WORD_UNIT[m[2]]);
}

function chartGrams(line: string): number {
	const m = line.match(/, (\d+(?:\.\d+)?) g$/);
	if (!m) throw new Error(`no grams in "${line}"`);
	return Number(m[1]);
}

describe('density rows pinned to their chart lines', () => {
	it('covers every row in the table', () => {
		expect(Object.keys(DENSITY).sort()).toEqual(Object.keys(CHART).sort());
	});

	for (const [id, [amount, unit, grams, line]] of Object.entries(CHART)) {
		it(`${id} reads ${line}`, () => {
			const row = DENSITY[id];
			expect(row.source.row).toBe(line);
			expect([row.amount, row.unit, row.grams]).toEqual([amount, unit, grams]);
			expect(row.grams).toBe(chartGrams(row.source.row));
			expect(toTsp(row.amount, row.unit)).toBeCloseTo(chartTsp(row.source.row), 9);
		});
	}
});
