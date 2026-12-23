// The recipe data contract. defineRecipe() checks a recipe when its module loads,
// so a bad sidecar fails the build and the unit tests, not the reader.

import { densityRow } from './density.js';
import { normalizeUnit } from './units.js';

export type Role = 'flour' | 'leavening' | 'binder' | 'fat' | 'sugar' | 'liquid' | 'salt' | 'spice' | 'flavor';

export type IngredientInput = {
	qty: number;
	/** Written unit: "cup", "cups", "Tbsp", "tsp", "g", "oz", "ml" or "" for a count. */
	unit?: string;
	item: string;
	/** A DENSITY id, used for grams when `grams` is not given. */
	density?: string;
	/** Grams for the base quantity. Given grams win over the density table. */
	grams?: number;
	/** Sub-list such as "coating". Rows are unique by group plus item. */
	group?: string;
	role?: Role;
	note?: string;
	optional?: boolean;
};

export type SourceLink = { title: string; site: string; url: string };

export type RecipeSource = {
	/** adapted: from someone else's recipe. original: the author's own. card: a transcribed card. */
	kind: 'adapted' | 'original' | 'card';
	title?: string;
	site?: string;
	url?: string;
	/**
	 * For an adapted recipe: true only when the url is known to be where the
	 * recipe came from. Otherwise the url is the closest published version
	 * found, and pages must not call it the origin.
	 */
	confirmed?: boolean;
	note?: string;
};

export type RecipeInput = {
	slug: string;
	name: string;
	kind: 'cookie' | 'bread' | 'cake' | 'other';
	yield: { amount: number; unit: string };
	oven?: { f: number };
	prepMinutes?: number;
	bakeMinutes?: number;
	pan?: string;
	diet?: Array<'vegan' | 'egg-free' | 'dairy-free'>;
	source: RecipeSource;
	alsoSeen?: SourceLink[];
	/** The author's own method, in the author's words. */
	steps: string[];
	ingredients: IngredientInput[];
};

export type Recipe = Readonly<RecipeInput>;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function requireHttps(url: string, where: string): void {
	if (!/^https:\/\/[^\s]+$/.test(url)) throw new Error(`${where}: the url must be https, got "${url}"`);
}

/** Validate a recipe and return it frozen. Throws with a message naming the fault. */
export function defineRecipe(input: RecipeInput): Recipe {
	const where = `recipe "${input.slug}"`;
	if (!SLUG.test(input.slug)) throw new Error(`${where}: the slug must be kebab case`);
	if (!input.name.trim()) throw new Error(`${where}: name is empty`);
	if (!(input.yield.amount > 0)) throw new Error(`${where}: the yield must be positive`);
	if (input.steps.length === 0) throw new Error(`${where}: there are no steps`);
	if (input.ingredients.length === 0) throw new Error(`${where}: there are no ingredients`);

	if (input.source.kind === 'adapted') {
		if (!input.source.url) throw new Error(`${where}: an adapted recipe needs a source url`);
		if (!input.source.title) throw new Error(`${where}: an adapted recipe needs a source title`);
	}
	if (input.source.url) requireHttps(input.source.url, where);
	for (const link of input.alsoSeen ?? []) requireHttps(link.url, where);

	const seen = new Set<string>();
	for (const ing of input.ingredients) {
		const key = `${ing.group ?? ''}::${ing.item}`;
		if (seen.has(key)) throw new Error(`${where}: duplicate ingredient "${ing.item}" in group "${ing.group ?? ''}"`);
		seen.add(key);
		if (!(ing.qty > 0)) throw new Error(`${where}: "${ing.item}" needs a positive quantity`);
		normalizeUnit(ing.unit);
		if (ing.density) densityRow(ing.density);
		if (ing.grams !== undefined && !(ing.grams > 0)) throw new Error(`${where}: "${ing.item}" grams must be positive`);
	}

	return Object.freeze({ ...input });
}
