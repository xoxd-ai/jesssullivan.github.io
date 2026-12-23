import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import RecipeCard from './RecipeCard.svelte';

// Drop Svelte's hydration markers, such as <!--[--> and <!---->, from server
// output. This walks the string rather than running a regex, so no partial
// "<!--" can survive a single pass. The output is only compared in tests.
function withoutMarkers(html: string): string {
	let out = '';
	let at = 0;
	for (;;) {
		const open = html.indexOf('<!--', at);
		if (open === -1) return out + html.slice(at);
		const close = html.indexOf('-->', open + 4);
		if (close === -1) return out + html.slice(at, open);
		out += html.slice(at, open);
		at = close + 3;
	}
}

describe('RecipeCard', () => {
	const { body } = render(RecipeCard, { props: { slug: 'vegan-snickerdoodles' } });
	const text = withoutMarkers(body);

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

	it('strips hydration markers with no comment opener left over', () => {
		expect(withoutMarkers('a<!--[-->b<!---->c<!--]-->d')).toBe('abcd');
		expect(withoutMarkers('a<!--<!--x-->b')).toBe('ab');
		expect(withoutMarkers('a<!--open')).toBe('a');
		expect(text).not.toContain('<!--');
	});

	it('shows no scaling notes at the base batch', () => {
		expect(text).not.toContain('Notes on scaling');
	});

	it('renders nothing for an unknown slug', () => {
		expect(withoutMarkers(render(RecipeCard, { props: { slug: 'no-such-recipe' } }).body)).toBe('');
	});
});
