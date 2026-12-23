import { describe, expect, it } from 'vitest';
import { scaleRecipe } from '@blog/recipe-core';
import { getRecipe, recipes } from './index';
import { recipeJsonLd, recipeJsonLdScript } from './jsonLd';

describe('recipe sidecars', () => {
	it('loads every sidecar under its own slug', () => {
		expect(Object.keys(recipes)).toContain('vegan-snickerdoodles');
		for (const [slug, recipe] of Object.entries(recipes)) expect(recipe.slug).toBe(slug);
	});

	it('gives every adapted recipe an https source url', () => {
		for (const recipe of Object.values(recipes)) {
			if (recipe.source.kind === 'adapted') expect(recipe.source.url).toMatch(/^https:\/\//);
		}
	});

	it('marks the snickerdoodle source as unconfirmed', () => {
		expect(getRecipe('vegan-snickerdoodles')?.source.confirmed).toBe(false);
	});

	it('gives the snickerdoodle grams from the density table, marked approximate', () => {
		const rows = scaleRecipe(getRecipe('vegan-snickerdoodles')!, 1).rows;
		const grams = Object.fromEntries(rows.map((r) => [r.key, Math.round(r.grams ?? -1)]));
		expect(grams['::margarine']).toBe(226);
		expect(grams['::granulated white sugar']).toBe(297);
		expect(grams['::unbleached white flour']).toBe(360);
		expect(grams['coating::granulated white sugar']).toBe(50);
		expect(grams['coating::cinnamon']).toBe(16);
		expect(rows.every((r) => r.gramsApprox)).toBe(true);
	});

	it('doubles the flour to 6 cups', () => {
		const flour = scaleRecipe(getRecipe('vegan-snickerdoodles')!, 2).rows.find((r) => r.role === 'flour');
		expect(flour?.us).toBe('6 cups');
	});
});

describe('recipe JSON-LD', () => {
	const recipe = getRecipe('vegan-snickerdoodles')!;

	it('describes a vegan cookie recipe with its own steps', () => {
		const ld = recipeJsonLd(recipe);
		expect(ld['@type']).toBe('Recipe');
		expect(ld.recipeYield).toBe('30 cookies');
		expect(ld.cookTime).toBe('PT14M');
		expect(ld.suitableForDiet).toBe('https://schema.org/VeganDiet');
		expect(ld.recipeIngredient).toContain('4 tbsp soy milk');
		expect(ld.recipeIngredient).toContain('1 tbsp cocoa powder (coating), optional');
		expect((ld.recipeInstructions as unknown[]).length).toBe(recipe.steps.length);
	});

	it('cites an unconfirmed source and never claims it as the origin', () => {
		const ld = recipeJsonLd(recipe);
		expect(ld.isBasedOn).toBeUndefined();
		const urls = (ld.citation as Array<{ url: string }>).map((c) => c.url);
		expect(urls).toEqual([
			'https://www.food.com/recipe/perfect-vegan-snickerdoodles-271238',
			'https://recidemia.com/recipe/BR.005.0650.001',
		]);
	});

	it('cannot be closed early by recipe text', () => {
		const script = recipeJsonLdScript({ ...recipe, name: '</script><b>x</b>' });
		expect(script.match(/<\/script>/g)?.length).toBe(1);
		expect(script.startsWith('<script type="application/ld+json">')).toBe(true);
	});
});
