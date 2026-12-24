import { defineRecipe } from '@blog/recipe-core';

// DRAFT. Not test baked. src/lib/recipes/index.ts globs ./*.ts only, so this
// file is not in the recipes map and its text cannot reach the built site.
// To publish: bake it, move this file up one folder, and set the post's
// published: true. drafts.test.ts checks it in the meantime.
//
// The quantities are an interim formula. An agent seat on sting assembled it
// for Jess from standard lean enriched dough ratios (about 58 percent water)
// and emailed it to them on December 23, 2026. No person or site sent it.
// The steps are written fresh for this blog.
export default defineRecipe({
	slug: 'braided-onion-bread',
	name: 'Caramelized onion braid',
	kind: 'bread',
	yield: { amount: 1, unit: 'loaf' },
	oven: { f: 375 },
	prepMinutes: 40,
	bakeMinutes: 35,
	diet: ['vegan', 'egg-free', 'dairy-free'],
	// original: no outside recipe is the source. If Jess adapts it from a
	// person or a site later, set kind 'adapted' and credit that source.
	source: {
		kind: 'original',
		note: 'Assembled from standard lean enriched dough ratios. Not test baked yet.',
	},
	ingredients: [
		{
			qty: 2,
			unit: '',
			item: 'large yellow onions, sliced thin',
			group: 'onions',
			note: 'About 450 g in all for a single batch.',
		},
		{ qty: 2, unit: 'tbsp', item: 'olive oil', density: 'olive-oil', group: 'onions', role: 'fat' },
		{ qty: 0.5, unit: 'tsp', item: 'fine salt', density: 'table-salt', group: 'onions', role: 'salt' },
		{ qty: 1, unit: 'tsp', item: 'sugar', density: 'granulated-sugar', group: 'onions', role: 'sugar' },
		{ qty: 4, unit: 'cups', item: 'bread flour', grams: 500, role: 'flour' },
		{ qty: 1.25, unit: 'cups', item: 'warm water', grams: 290, role: 'liquid' },
		{ qty: 3, unit: 'tbsp', item: 'olive oil', grams: 40, role: 'fat' },
		{ qty: 1.5, unit: 'tbsp', item: 'sugar', grams: 20, role: 'sugar' },
		{ qty: 1.75, unit: 'tsp', item: 'fine salt', grams: 10, role: 'salt' },
		{ qty: 2, unit: 'tsp', item: 'instant yeast', grams: 6, role: 'leavening' },
		{ qty: 1, unit: 'tsp', item: 'onion powder', grams: 3, role: 'flavor', optional: true },
		{ qty: 1, unit: 'tbsp', item: 'soy milk', density: 'soy-milk', group: 'glaze', role: 'liquid' },
		{ qty: 1, unit: 'tsp', item: 'maple syrup', group: 'glaze', role: 'sugar' },
		{ qty: 1, unit: 'tbsp', item: 'poppy or nigella seeds', group: 'topping' },
	],
	steps: [
		'Warm the oil in a wide pan over low heat. Add the onions, salt and sugar. Cook them slowly for 30 to 40 minutes, stirring now and then, until they are deep gold and soft. Let them cool all the way. They shrink to about a third of their raw weight.',
		'Stir the flour, water, oil, sugar, salt, yeast and onion powder, if you use it, into a shaggy dough. Knead it for 8 to 10 minutes, until it is smooth and only a little tacky.',
		'Cover the bowl and leave the dough until it has doubled, 60 to 90 minutes.',
		'Cut the dough into three equal pieces. Roll each one out into a long strip about 14 by 5 inches (35 by 12 cm).',
		'Spread a third of the onions down each strip, keeping a bare edge of about half an inch (1 cm). Roll each strip up tightly from a long side, then pinch the seam closed from end to end.',
		'Lay the three ropes seam side down and braid them. Pinch each end together and fold it under.',
		'Set the braid on a lined tray, cover it loosely and let it rise until puffy, 40 to 50 minutes.',
		'Heat the oven to 375°F (190°C). Stir the soy milk and maple syrup together and brush it over the loaf. Scatter the seeds and a little flaky salt on top.',
		'Bake 30 to 35 minutes, until the crust is deep brown and the middle reads about 195°F (90°C). Let it cool for an hour before you cut it.',
	],
});
