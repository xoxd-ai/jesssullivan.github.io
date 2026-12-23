// Batch scaling, with notes where baking does not scale in a straight line.

import { densityRow, gramsFor } from './density.js';
import { formatCount, formatGrams, formatUsVolume, formatWritten } from './format.js';
import type { Recipe, Role } from './schema.js';
import { G_PER_OZ, isVolume, normalizeUnit } from './units.js';

export type ScaledRow = {
	key: string;
	group: string;
	item: string;
	qty: number;
	unit: string;
	/** The US measure as a cook reads it, for example "¾ cup". */
	us: string;
	/** Grams for this row, or undefined when neither the recipe nor the table gives a weight. */
	grams: number | undefined;
	/** True when the grams come from the density table and not from the recipe. */
	gramsApprox: boolean;
	/** The metric reading, for example "297 g". */
	metric: string;
	role: Role | undefined;
	note: string | undefined;
	optional: boolean;
};

export type ScaleWarning = { id: 'leavening' | 'bake-time' | 'pan'; text: string };

export type ScaledRecipe = {
	factor: number;
	yieldAmount: number;
	yieldUnit: string;
	rows: ScaledRow[];
	warnings: ScaleWarning[];
};

export const WARNINGS: Record<ScaleWarning['id'], string> = {
	leavening: 'Leavening may not scale in a straight line. Check the rise on one sheet before you triple a batch.',
	'bake-time':
		'Keep the oven and the bake time the same when each portion stays the same size. More dough means more sheets, not a longer bake.',
	pan: 'A bigger batch needs more pans, or a pan with the matching area.',
};

export function rowKey(group: string | undefined, item: string): string {
	return `${group ?? ''}::${item}`;
}

export function scaleRecipe(recipe: Recipe, factor: number): ScaledRecipe {
	if (!(factor > 0) || !Number.isFinite(factor)) throw new Error('the scale factor must be a positive number');

	const rows: ScaledRow[] = recipe.ingredients.map((ing) => {
		const qty = ing.qty * factor;
		const unit = normalizeUnit(ing.unit);
		let grams: number | undefined;
		let gramsApprox = false;
		if (typeof ing.grams === 'number') grams = ing.grams * factor;
		else if (unit === 'g') grams = qty;
		else if (unit === 'oz') grams = qty * G_PER_OZ;
		else if (ing.density && isVolume(unit)) {
			grams = gramsFor(ing.density, qty, unit);
			gramsApprox = true;
		}
		// The base batch reads as written. A scaled batch reads in the unit a cook would reach for.
		const us = isVolume(unit)
			? factor === 1
				? formatWritten(qty, unit)
				: formatUsVolume(qty, unit)
			: unit === 'count'
				? formatCount(qty)
				: unit === 'g' || unit === 'oz'
					? formatGrams(grams ?? 0)
					: `${Math.round(qty)} ml`;
		const metric = grams === undefined ? us : formatGrams(grams);
		return {
			key: rowKey(ing.group, ing.item),
			group: ing.group ?? '',
			item: ing.item,
			qty,
			unit,
			us,
			grams,
			gramsApprox,
			metric,
			role: ing.role,
			note: ing.note ?? (ing.density ? densityRow(ing.density).note : undefined),
			optional: ing.optional === true,
		};
	});

	const warnings: ScaleWarning[] = [];
	if (factor !== 1) {
		if (recipe.ingredients.some((i) => i.role === 'leavening'))
			warnings.push({ id: 'leavening', text: WARNINGS.leavening });
		warnings.push({ id: 'bake-time', text: WARNINGS['bake-time'] });
		if (recipe.pan) warnings.push({ id: 'pan', text: WARNINGS.pan });
	}

	return {
		factor,
		yieldAmount: recipe.yield.amount * factor,
		yieldUnit: recipe.yield.unit,
		rows,
		warnings,
	};
}

// By-weight helpers, carried over unchanged from tinyland-goo src/lib/scale.ts.

export type WeightIngredient = { item: string; grams: number; role: string };
export type WeightUnit = 'g' | 'oz';

/** Scale a base-batch gram amount by the batch factor. */
export function scaleGrams(grams: number, factor: number): number {
	return grams * factor;
}

/** Convert grams to ounces. */
export function gramsToOz(grams: number): number {
	return grams / G_PER_OZ;
}

/** Sum the base-batch ingredient grams, then scale by the factor. */
export function batchTotalGrams(ingredients: WeightIngredient[], factor: number): number {
	return ingredients.reduce((sum, i) => sum + i.grams, 0) * factor;
}

/** Format one scaled ingredient amount for display in the chosen unit. */
export function formatAmount(grams: number, factor: number, unit: WeightUnit): string {
	const scaled = scaleGrams(grams, factor);
	return unit === 'oz' ? gramsToOz(scaled).toFixed(3) : scaled.toFixed(2);
}
