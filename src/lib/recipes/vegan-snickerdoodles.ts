import { defineRecipe } from '@blog/recipe-core';

// Ingredient quantities are as the recipe circulates online. The steps are
// written fresh for this blog. The origin is unknown, so the source is the
// closest published version found, not a claimed origin (confirmed: false).
export default defineRecipe({
	slug: 'vegan-snickerdoodles',
	name: 'Vegan snickerdoodles',
	kind: 'cookie',
	yield: { amount: 30, unit: 'cookies' },
	oven: { f: 300 },
	bakeMinutes: 14,
	diet: ['vegan', 'egg-free', 'dairy-free'],
	source: {
		kind: 'adapted',
		confirmed: false,
		title: 'Perfect Vegan Snickerdoodles',
		site: 'Food.com',
		url: 'https://www.food.com/recipe/perfect-vegan-snickerdoodles-271238',
	},
	alsoSeen: [
		{
			title: 'Vegan Snickerdoodles',
			site: 'Recidemia',
			url: 'https://recidemia.com/recipe/BR.005.0650.001',
		},
	],
	ingredients: [
		{ qty: 1, unit: 'cup', item: 'margarine', density: 'margarine', role: 'fat', note: 'Use a vegan margarine.' },
		{ qty: 1.5, unit: 'cups', item: 'granulated white sugar', density: 'granulated-sugar', role: 'sugar' },
		{ qty: 1, unit: 'tsp', item: 'vanilla', density: 'vanilla-extract', role: 'flavor' },
		{ qty: 4, unit: 'tbsp', item: 'soy milk', density: 'soy-milk', role: 'liquid' },
		{
			qty: 2,
			unit: 'tbsp',
			item: 'cornstarch, whisked into the soy milk',
			density: 'cornstarch',
			role: 'binder',
		},
		{
			qty: 3,
			unit: 'cups',
			item: 'unbleached white flour',
			density: 'all-purpose-flour',
			role: 'flour',
			note: 'Weighed on the all-purpose flour row.',
		},
		{ qty: 0.5, unit: 'tsp', item: 'salt', density: 'table-salt', role: 'salt' },
		{ qty: 1, unit: 'tsp', item: 'baking powder', density: 'baking-powder', role: 'leavening' },
		{
			qty: 1,
			unit: 'tsp',
			item: 'tapioca starch or cornstarch',
			density: 'tapioca-starch',
			role: 'binder',
			note: 'Cornstarch weighs about the same.',
		},
		{ qty: 4, unit: 'tbsp', item: 'granulated white sugar', density: 'granulated-sugar', group: 'coating' },
		{ qty: 2, unit: 'tbsp', item: 'cinnamon', density: 'cinnamon-ground', group: 'coating', role: 'spice' },
		{
			qty: 1,
			unit: 'tbsp',
			item: 'cocoa powder',
			density: 'cocoa-unsweetened',
			group: 'coating',
			optional: true,
		},
	],
	steps: [
		'Heat the oven to 300°F (150°C). The baking sheets stay ungreased.',
		'Whisk the soy milk and the cornstarch in a cup until no lumps remain.',
		'Beat the margarine with the dough sugar until smooth. Beat in the vanilla and the soy milk mixture.',
		'In a second bowl, stir the flour, salt, baking powder and tapioca starch together. Stir them into the wet bowl until no dry flour shows.',
		'In a small bowl, stir the coating sugar, cinnamon and cocoa, if you use it.',
		'Scoop about 3 tbsp of dough, roll it into a ball and roll the ball in the coating until no dough shows. Set it on the sheet and repeat with the rest of the dough.',
		'Flatten each ball with the bottom of a glass until it is about an inch thick.',
		'Bake 12 to 14 minutes and no longer. They come out looking soft and underdone, which is right.',
		'Leave them on the sheet for 10 minutes, then move them to a rack to cool all the way.',
	],
});
