// Display formatting for scaled quantities.

import { TSP_PER_CUP, TSP_PER_TBSP, isVolume, normalizeUnit, toTsp } from './units.js';

const GLYPHS: Record<string, string> = {
	'1/8': '⅛',
	'1/4': '¼',
	'1/3': '⅓',
	'3/8': '⅜',
	'1/2': '½',
	'5/8': '⅝',
	'2/3': '⅔',
	'3/4': '¾',
	'7/8': '⅞',
};

function gcd(a: number, b: number): number {
	return b === 0 ? a : gcd(b, a % b);
}

function withWhole(whole: number, num: number, den: number): string {
	if (num === 0) return String(whole);
	const g = gcd(num, den);
	const key = `${num / g}/${den / g}`;
	const glyph = GLYPHS[key] ?? key;
	return whole > 0 ? `${whole}${glyph}` : glyph;
}

/**
 * The original RecipeScaler formatter: snap to the nearest eighth.
 * Kept byte for byte so posts built on the old component render the same.
 */
export function formatEighths(value: number): string {
	if (!Number.isFinite(value)) return '0';
	const eighths = Math.round(value * 8);
	if (eighths === 0) return '0';
	return withWhole(Math.floor(eighths / 8), eighths % 8, 8);
}

/** The original RecipeScaler metric formatter: whole grams, kilograms from 1000 g. */
export function formatLegacyGrams(grams: number): string {
	const g = Math.round(grams);
	return g >= 1000 ? `${(g / 1000).toFixed(g % 1000 === 0 ? 0 : 2)} kg` : `${g} g`;
}

const FRACTIONS: Array<[number, number]> = [
	[0, 1],
	[1, 8],
	[1, 4],
	[1, 3],
	[3, 8],
	[1, 2],
	[5, 8],
	[2, 3],
	[3, 4],
	[7, 8],
	[1, 1],
];

/** Snap to the nearest eighth or third, as a kitchen measure set reads. */
export function formatFraction(value: number): string {
	if (!Number.isFinite(value) || value <= 0) return '0';
	let whole = Math.floor(value);
	const rest = value - whole;
	let best: [number, number] = [0, 1];
	for (const f of FRACTIONS) {
		if (Math.abs(rest - f[0] / f[1]) < Math.abs(rest - best[0] / best[1]) - 1e-9) best = f;
	}
	if (best[0] === best[1]) {
		whole += 1;
		best = [0, 1];
	}
	if (whole === 0 && best[0] === 0) return '0';
	return withWhole(whole, best[0], best[1]);
}

const PINCH_TSP = 1 / 8;
const CUP_FROM_TSP = TSP_PER_CUP / 4; // a quarter cup and up reads in cups

const TBSP_PER_CUP = TSP_PER_CUP / TSP_PER_TBSP;

/**
 * Format a US volume in the unit a cook would reach for: cups from ¼ cup,
 * tablespoons from 1 tbsp, then teaspoons, then "a pinch" under ⅛ tsp.
 *
 * A cup fraction is used only for ¼, ⅓, ½, ⅔ and ¾ cup, since few measuring
 * sets have a ⅛, ⅜, ⅝ or ⅞ cup. Those amounts read in tablespoons: "6 tbsp"
 * under a cup, "1 cup + 6 tbsp" above it.
 */
export function formatUsVolume(qty: number, unit: string): string {
	const u = normalizeUnit(unit);
	if (!isVolume(u)) throw new Error(`formatUsVolume needs a volume unit, got "${unit}"`);
	const tsp = toTsp(qty, u);
	if (tsp < PINCH_TSP - 1e-9) return 'a pinch';
	if (tsp >= CUP_FROM_TSP - 1e-9) {
		const cups = tsp / TSP_PER_CUP;
		const text = formatFraction(cups);
		if (!/[⅛⅜⅝⅞]/.test(text)) {
			return `${text} ${cups > 1 + 1e-9 && text !== '1' ? 'cups' : 'cup'}`;
		}
		// Whole tablespoons: the eighth-cup snap above was already up to 1 tbsp off.
		const whole = Math.floor(cups);
		const tbsp = Math.round((cups - whole) * TBSP_PER_CUP);
		if (whole === 0) return `${tbsp} tbsp`;
		return `${whole} ${whole > 1 ? 'cups' : 'cup'} + ${tbsp} tbsp`;
	}
	if (tsp >= TSP_PER_TBSP - 1e-9) return `${formatFraction(tsp / TSP_PER_TBSP)} tbsp`;
	return `${formatFraction(tsp)} tsp`;
}

/**
 * Format a measure in the unit it was written in, as the base recipe reads:
 * "4 tbsp" stays "4 tbsp" and "1½ cups" stays "1½ cups".
 */
export function formatWritten(qty: number, unit: string): string {
	const u = normalizeUnit(unit);
	if (u === 'count') return formatCount(qty);
	if (!isVolume(u)) throw new Error(`formatWritten needs a volume or count unit, got "${unit}"`);
	const text = formatFraction(qty);
	if (u === 'cup') return `${text} ${qty > 1 + 1e-9 ? 'cups' : 'cup'}`;
	return `${text} ${u}`;
}

/** Count items ("1 onion") round to halves. */
export function formatCount(qty: number): string {
	const halves = Math.round(qty * 2);
	return withWhole(Math.floor(halves / 2), halves % 2, 2);
}

function trimDecimal(text: string): string {
	return text.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

/** One decimal under 10 g, whole grams to 1000 g, then kilograms. */
export function formatGrams(grams: number): string {
	if (grams >= 1000) return `${trimDecimal((grams / 1000).toFixed(2))} kg`;
	if (grams < 10) return `${trimDecimal(grams.toFixed(1))} g`;
	return `${Math.round(grams)} g`;
}

export function formatMl(ml: number): string {
	if (ml >= 1000) return `${trimDecimal((ml / 1000).toFixed(2))} l`;
	if (ml < 10) return `${trimDecimal(ml.toFixed(1))} ml`;
	return `${Math.round(ml)} ml`;
}
