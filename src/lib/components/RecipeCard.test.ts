import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import RecipeCard from './RecipeCard.svelte';

describe('RecipeCard', () => {
	const { body } = render(RecipeCard, { props: { slug: 'vegan-snickerdoodles' } });
	const text = body.replace(/<!--[^>]*-->/g, '');

	it('prerenders the base batch in written US units with approximate grams', () => {
		expect(text).toContain('1½ cups');
		expect(text).toContain('4 tbsp');
		expect(text).toMatch(/≈<\/span><span class="sr-only">about(&nbsp;|\u00a0)<\/span>297 g/);
		expect(text).toContain('Makes about 30 cookies.');
		expect(text).toContain('Oven 300°F (150°C).');
	});

	it('hides the batch controls until hydration and labels them', () => {
		expect(text).toMatch(/<fieldset[^>]*hidden/);
		expect(text).toContain('<legend class="mb-1 text-sm font-medium">Batch size</legend>');
		expect(text.match(/type="radio"/g)?.length).toBe(5);
	});

	it('rings each batch badge when its hidden radio has keyboard focus', () => {
		const labels = [...text.matchAll(/<label class="badge[^"]*"/g)].map((m) => m[0]);
		expect(labels.length).toBe(5);
		for (const label of labels) {
			expect(label).toContain('has-focus-visible:outline-2');
			expect(label).toContain('has-focus-visible:outline-primary-500');
		}
	});

	it('lists the coating as its own group', () => {
		expect(text).toContain('For the coating');
		expect(text.match(/granulated white sugar/g)?.length).toBe(2);
	});

	it('calls the source the closest published version, not the origin', () => {
		expect(text).toContain('Adapted from a recipe that circulates online.');
		expect(text).toContain('Closest published version:');
		expect(text).toContain('href="https://www.food.com/recipe/perfect-vegan-snickerdoodles-271238"');
		expect(text).toContain('href="https://recidemia.com/recipe/BR.005.0650.001"');
	});

	it('shows no scaling notes at the base batch', () => {
		expect(text).not.toContain('Notes on scaling');
	});

	it('renders nothing for an unknown slug', () => {
		expect(render(RecipeCard, { props: { slug: 'no-such-recipe' } }).body.replace(/<!--[^>]*-->/g, '')).toBe('');
	});
});
