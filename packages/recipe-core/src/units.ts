// US customary volume, mass and oven temperature units.

export const TSP_PER_TBSP = 3;
export const TBSP_PER_CUP = 16;
export const TSP_PER_CUP = TSP_PER_TBSP * TBSP_PER_CUP;
/** One US customary cup, 8 US fluid ounces of 29.5735295625 ml. */
export const ML_PER_US_CUP = 236.5882365;
/** The international avoirdupois ounce. */
export const G_PER_OZ = 28.349523125;

export type VolumeUnit = 'tsp' | 'tbsp' | 'cup';
export type MassUnit = 'g' | 'oz';
export type Unit = VolumeUnit | MassUnit | 'ml' | 'count';

// No bare 't' alias. Lookup is case-blind, and US recipes write 'T' for a
// tablespoon and 't' for a teaspoon, so a bare letter is refused.
const ALIASES: Record<string, Unit> = {
	tsp: 'tsp',
	teaspoon: 'tsp',
	teaspoons: 'tsp',
	tbsp: 'tbsp',
	tbs: 'tbsp',
	tablespoon: 'tbsp',
	tablespoons: 'tbsp',
	cup: 'cup',
	cups: 'cup',
	c: 'cup',
	g: 'g',
	gram: 'g',
	grams: 'g',
	oz: 'oz',
	ounce: 'oz',
	ounces: 'oz',
	ml: 'ml',
	milliliter: 'ml',
	milliliters: 'ml',
	'': 'count',
	count: 'count',
};

/** Map a written unit ("Tbsp", "cups", "") to its id. Throws on an unknown unit. */
export function normalizeUnit(unit: string | undefined): Unit {
	const key = (unit ?? '').trim().toLowerCase().replace(/\.$/, '');
	const found = ALIASES[key];
	if (!found) throw new Error(`unknown unit: ${unit}`);
	return found;
}

export function isVolume(unit: Unit): unit is VolumeUnit {
	return unit === 'tsp' || unit === 'tbsp' || unit === 'cup';
}

const TSP_IN: Record<VolumeUnit, number> = { tsp: 1, tbsp: TSP_PER_TBSP, cup: TSP_PER_CUP };

/** Convert a US volume to teaspoons. */
export function toTsp(qty: number, unit: VolumeUnit): number {
	return qty * TSP_IN[unit];
}

export function tspToMl(tsp: number): number {
	return (tsp / TSP_PER_CUP) * ML_PER_US_CUP;
}

export function fahrenheitToCelsius(f: number): number {
	return ((f - 32) * 5) / 9;
}

/** "300°F (150°C)". Celsius rounds to the nearest 5, as oven dials do. */
export function formatTemp(f: number): string {
	const c = Math.round(fahrenheitToCelsius(f) / 5) * 5;
	return `${f}°F (${c}°C)`;
}
