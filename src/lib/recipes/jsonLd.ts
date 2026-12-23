// schema.org Recipe JSON-LD for a post with a recipe sidecar.
//
// An unconfirmed source goes in `citation`, never in `isBasedOn`, so the
// markup does not claim an origin the post does not claim.

import { formatTemp, scaleRecipe, type Recipe } from '@blog/recipe-core';

const SITE = 'https://transscendsurvival.org';

const CATEGORY: Record<Recipe['kind'], string> = {
	cookie: 'Cookies',
	bread: 'Bread',
	cake: 'Cake',
	other: 'Baking',
};

const DIET: Record<string, string> = {
	vegan: 'https://schema.org/VeganDiet',
};

function isoMinutes(minutes: number): string {
	return `PT${minutes}M`;
}

export type RecipeJsonLdContext = {
	description?: string;
	image?: string;
	datePublished?: string;
	keywords?: string[];
	/** The post's schema.org author value. Defaults to Jess, as before authors existed. */
	author?: unknown;
};

export function recipeJsonLd(recipe: Recipe, context: RecipeJsonLdContext = {}): Record<string, unknown> {
	const base = scaleRecipe(recipe, 1);
	const ingredients = base.rows.map((row) => {
		const group = row.group ? ` (${row.group})` : '';
		const optional = row.optional ? ', optional' : '';
		return `${row.us} ${row.item}${group}${optional}`;
	});
	const steps = recipe.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text }));
	const sources = [
		...(recipe.source.url
			? [{ title: recipe.source.title ?? recipe.source.url, site: recipe.source.site, url: recipe.source.url }]
			: []),
		...(recipe.alsoSeen ?? []),
	].map((s) => ({
		'@type': 'CreativeWork',
		name: s.title,
		url: s.url,
		...(s.site ? { publisher: { '@type': 'Organization', name: s.site } } : {}),
	}));
	const confirmedOrigin = recipe.source.kind === 'adapted' && recipe.source.confirmed === true;
	const diets = (recipe.diet ?? []).map((d) => DIET[d]).filter((d): d is string => Boolean(d));

	return {
		'@context': 'https://schema.org',
		'@type': 'Recipe',
		name: recipe.name,
		url: `${SITE}/blog/${recipe.slug}`,
		author: context.author ?? { '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' },
		...(context.description ? { description: context.description } : {}),
		...(context.image ? { image: context.image } : {}),
		...(context.datePublished ? { datePublished: context.datePublished } : {}),
		...(context.keywords?.length ? { keywords: context.keywords.join(', ') } : {}),
		recipeCategory: CATEGORY[recipe.kind],
		recipeYield: `${recipe.yield.amount} ${recipe.yield.unit}`,
		...(recipe.prepMinutes ? { prepTime: isoMinutes(recipe.prepMinutes) } : {}),
		...(recipe.bakeMinutes ? { cookTime: isoMinutes(recipe.bakeMinutes) } : {}),
		...(recipe.oven ? { cookingMethod: `Baked at ${formatTemp(recipe.oven.f)}` } : {}),
		...(diets.length ? { suitableForDiet: diets.length === 1 ? diets[0] : diets } : {}),
		recipeIngredient: ingredients,
		recipeInstructions: steps,
		...(sources.length
			? confirmedOrigin
				? { isBasedOn: sources[0], citation: sources.slice(1) }
				: { citation: sources }
			: {}),
	};
}

/**
 * The JSON-LD as a script tag string. "<" is escaped so recipe text can never
 * close the tag early. Split literals keep the Svelte parser away from it.
 */
export function recipeJsonLdScript(recipe: Recipe, context: RecipeJsonLdContext = {}): string {
	const json = JSON.stringify(recipeJsonLd(recipe, context)).replace(/</g, '\\u003c');
	return '<' + 'script type="application/ld+json">' + json + '</' + 'script>';
}
