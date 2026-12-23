// Grams per measured volume, one cited row per ingredient.
//
// Each row keeps the chart line it came from, so a reader can check it. The
// table holds only what the blog's recipes use plus a short bread starter set.
// It is not a copy of any chart.

import { isVolume, normalizeUnit, toTsp, type VolumeUnit } from './units.js';

export type DensitySource = { name: string; url: string; row: string };

export type DensityRow = {
	id: string;
	label: string;
	/** The chart's own measure: this many `unit` weigh `grams`. */
	amount: number;
	unit: VolumeUnit;
	grams: number;
	source: DensitySource;
	/** Set when the row stands in for a different ingredient. */
	note?: string;
};

const KA_URL = 'https://www.kingarthurbaking.com/learn/ingredient-weight-chart';
const ka = (row: string): DensitySource => ({ name: 'King Arthur ingredient weight chart', url: KA_URL, row });
const usda = (fdcId: number, row: string): DensitySource => ({
	name: 'USDA FoodData Central',
	url: `https://fdc.nal.usda.gov/food-details/${fdcId}/nutrients`,
	row,
});

const rows: DensityRow[] = [
	{
		id: 'all-purpose-flour',
		label: 'all-purpose flour',
		amount: 1,
		unit: 'cup',
		grams: 120,
		source: ka('All-Purpose Flour, 1 cup, 120 g'),
	},
	{
		id: 'bread-flour',
		label: 'bread flour',
		amount: 1,
		unit: 'cup',
		grams: 120,
		source: ka('Bread Flour, 1 cup, 120 g'),
	},
	{
		id: 'granulated-sugar',
		label: 'granulated white sugar',
		amount: 1,
		unit: 'cup',
		grams: 198,
		source: ka('Sugar (granulated white), 1 cup, 198 g'),
	},
	{
		id: 'brown-sugar-packed',
		label: 'brown sugar, packed',
		amount: 1,
		unit: 'cup',
		grams: 213,
		source: ka('Brown sugar (dark or light, packed), 1 cup, 213 g'),
	},
	{
		id: 'butter',
		label: 'butter',
		amount: 0.5,
		unit: 'cup',
		grams: 113,
		source: ka('Butter, 8 tablespoons (1/2 cup), 113 g'),
	},
	{
		id: 'margarine',
		label: 'margarine',
		amount: 0.5,
		unit: 'cup',
		grams: 113,
		source: ka('Butter, 8 tablespoons (1/2 cup), 113 g'),
		note: 'Stand-in: the chart has no margarine row, so this uses the butter row.',
	},
	{ id: 'milk', label: 'milk', amount: 1, unit: 'cup', grams: 227, source: ka('Milk (fresh), 1 cup, 227 g') },
	{
		id: 'soy-milk',
		label: 'soy milk',
		amount: 1,
		unit: 'cup',
		grams: 227,
		source: ka('Milk (fresh), 1 cup, 227 g'),
		note: 'Stand-in: the chart has no soy milk row, so this uses the fresh milk row.',
	},
	{ id: 'water', label: 'water', amount: 1, unit: 'cup', grams: 227, source: ka('Water, 1 cup, 227 g') },
	{ id: 'molasses', label: 'molasses', amount: 0.25, unit: 'cup', grams: 85, source: ka('Molasses, 1/4 cup, 85 g') },
	{ id: 'olive-oil', label: 'olive oil', amount: 0.25, unit: 'cup', grams: 50, source: ka('Olive oil, 1/4 cup, 50 g') },
	{
		id: 'cornstarch',
		label: 'cornstarch',
		amount: 0.25,
		unit: 'cup',
		grams: 28,
		source: ka('Cornstarch, 1/4 cup, 28 g'),
	},
	{
		id: 'tapioca-starch',
		label: 'tapioca starch',
		amount: 1,
		unit: 'cup',
		grams: 113,
		source: ka('Tapioca starch or flour, 1 cup, 113 g'),
	},
	{
		id: 'vanilla-extract',
		label: 'vanilla extract',
		amount: 1,
		unit: 'tbsp',
		grams: 14,
		source: ka('Vanilla Extract, 1 tablespoon, 14 g'),
	},
	{
		id: 'table-salt',
		label: 'table salt',
		amount: 1,
		unit: 'tbsp',
		grams: 18,
		source: ka('Salt (table), 1 tablespoon, 18 g'),
	},
	{
		id: 'baking-powder',
		label: 'baking powder',
		amount: 1,
		unit: 'tsp',
		grams: 4,
		source: ka('Baking powder, 1 teaspoon, 4 g'),
	},
	{
		id: 'baking-soda',
		label: 'baking soda',
		amount: 0.5,
		unit: 'tsp',
		grams: 3,
		source: ka('Baking soda, 1/2 teaspoon, 3 g'),
	},
	{
		id: 'cocoa-unsweetened',
		label: 'cocoa powder, unsweetened',
		amount: 0.5,
		unit: 'cup',
		grams: 42,
		source: ka('Cocoa (unsweetened), 1/2 cup, 42 g'),
	},
	{
		id: 'onion-diced',
		label: 'onion, diced',
		amount: 1,
		unit: 'cup',
		grams: 142,
		source: ka('Onions (fresh, diced), 1 cup, 142 g'),
	},
	{
		id: 'instant-yeast',
		label: 'instant yeast',
		amount: 2.25,
		unit: 'tsp',
		grams: 7,
		source: ka('Yeast (instant), 2 1/4 teaspoons, 7 g'),
	},
	{
		id: 'cinnamon-ground',
		label: 'cinnamon, ground',
		amount: 1,
		unit: 'tbsp',
		grams: 7.8,
		source: usda(171320, 'Spices, cinnamon, ground, 1 tbsp, 7.8 g'),
		note: 'The King Arthur chart has no ground cinnamon row.',
	},
];

export const DENSITY: Readonly<Record<string, DensityRow>> = Object.freeze(
	Object.fromEntries(rows.map((row) => [row.id, Object.freeze(row)])),
);

export function densityRow(id: string): DensityRow {
	const row = DENSITY[id];
	if (!row) throw new Error(`no density row for "${id}"`);
	return row;
}

/** Grams in `qty` of a US volume `unit` of ingredient `id`. */
export function gramsFor(id: string, qty: number, unit: string): number {
	const row = densityRow(id);
	const u = normalizeUnit(unit);
	if (!isVolume(u)) throw new Error(`gramsFor needs a volume unit, got "${unit}"`);
	return (toTsp(qty, u) / toTsp(row.amount, row.unit)) * row.grams;
}
