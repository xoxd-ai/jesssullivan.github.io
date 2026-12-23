import { describe, expect, it } from 'vitest';
import { defineRecipe, type RecipeInput } from '../src/index';

const ok: RecipeInput = {
	slug: 'ok',
	name: 'OK',
	kind: 'cookie',
	yield: { amount: 1, unit: 'cookie' },
	source: { kind: 'adapted', title: 'A page', site: 'A site', url: 'https://example.org/a' },
	steps: ['Bake.'],
	ingredients: [{ qty: 1, unit: 'cup', item: 'flour', density: 'all-purpose-flour' }],
};

describe('defineRecipe', () => {
	it('accepts a well-formed recipe', () => {
		expect(defineRecipe(ok).slug).toBe('ok');
	});

	it('rejects an adapted recipe with no source URL', () => {
		expect(() => defineRecipe({ ...ok, source: { kind: 'adapted', title: 'A page' } })).toThrow(/source url/);
	});

	it('rejects a source URL that is not https', () => {
		expect(() => defineRecipe({ ...ok, source: { kind: 'adapted', title: 'A', url: 'http://example.org' } })).toThrow(
			/https/,
		);
	});

	it('rejects a duplicate group and item pair', () => {
		expect(() => defineRecipe({ ...ok, ingredients: [ok.ingredients[0]!, { ...ok.ingredients[0]! }] })).toThrow(
			/duplicate/,
		);
	});

	it('rejects an unknown density id and a non-positive quantity', () => {
		expect(() => defineRecipe({ ...ok, ingredients: [{ qty: 1, unit: 'cup', item: 'x', density: 'nope' }] })).toThrow(
			/no density row/,
		);
		expect(() => defineRecipe({ ...ok, ingredients: [{ qty: 0, unit: 'cup', item: 'x' }] })).toThrow(/positive/);
	});

	it('rejects a slug that is not kebab case', () => {
		expect(() => defineRecipe({ ...ok, slug: 'Not A Slug' })).toThrow(/slug/);
	});
});
