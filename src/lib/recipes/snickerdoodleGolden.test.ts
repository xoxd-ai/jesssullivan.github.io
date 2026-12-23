import { describe, expect, it } from 'vitest';
import { scaleRecipe } from '@blog/recipe-core';
import { getRecipe } from './index';

// Every snickerdoodle row at the four preset batches, US reading and weight.
// The figures were worked out by hand from the cited density rows, apart from
// the code, so a changed density row or rounding rule fails here.
const GOLDEN: Record<string, Record<string, [string, string]>> = {
	'0.5': {
		'::margarine': ['½ cup', '113 g'],
		'::granulated white sugar': ['¾ cup', '149 g'],
		'::vanilla': ['½ tsp', '2.3 g'],
		'::soy milk': ['2 tbsp', '28 g'],
		'::cornstarch, whisked into the soy milk': ['1 tbsp', '7 g'],
		'::unbleached white flour': ['1½ cups', '180 g'],
		'::salt': ['¼ tsp', '1.5 g'],
		'::baking powder': ['½ tsp', '2 g'],
		'::tapioca starch or cornstarch': ['½ tsp', '1.2 g'],
		'coating::granulated white sugar': ['2 tbsp', '25 g'],
		'coating::cinnamon': ['1 tbsp', '7.8 g'],
		'coating::cocoa powder': ['1½ tsp', '2.6 g'],
	},
	'1': {
		'::margarine': ['1 cup', '226 g'],
		'::granulated white sugar': ['1½ cups', '297 g'],
		'::vanilla': ['1 tsp', '4.7 g'],
		'::soy milk': ['4 tbsp', '57 g'],
		'::cornstarch, whisked into the soy milk': ['2 tbsp', '14 g'],
		'::unbleached white flour': ['3 cups', '360 g'],
		'::salt': ['½ tsp', '3 g'],
		'::baking powder': ['1 tsp', '4 g'],
		'::tapioca starch or cornstarch': ['1 tsp', '2.4 g'],
		'coating::granulated white sugar': ['4 tbsp', '50 g'],
		'coating::cinnamon': ['2 tbsp', '16 g'],
		'coating::cocoa powder': ['1 tbsp', '5.3 g'],
	},
	'2': {
		'::margarine': ['2 cups', '452 g'],
		'::granulated white sugar': ['3 cups', '594 g'],
		'::vanilla': ['2 tsp', '9.3 g'],
		'::soy milk': ['½ cup', '114 g'],
		'::cornstarch, whisked into the soy milk': ['¼ cup', '28 g'],
		'::unbleached white flour': ['6 cups', '720 g'],
		'::salt': ['1 tsp', '6 g'],
		'::baking powder': ['2 tsp', '8 g'],
		'::tapioca starch or cornstarch': ['2 tsp', '4.7 g'],
		'coating::granulated white sugar': ['½ cup', '99 g'],
		'coating::cinnamon': ['¼ cup', '31 g'],
		'coating::cocoa powder': ['2 tbsp', '11 g'],
	},
	'3': {
		'::margarine': ['3 cups', '678 g'],
		'::granulated white sugar': ['4½ cups', '891 g'],
		'::vanilla': ['1 tbsp', '14 g'],
		'::soy milk': ['¾ cup', '170 g'],
		'::cornstarch, whisked into the soy milk': ['6 tbsp', '42 g'],
		'::unbleached white flour': ['9 cups', '1.08 kg'],
		'::salt': ['1½ tsp', '9 g'],
		'::baking powder': ['1 tbsp', '12 g'],
		'::tapioca starch or cornstarch': ['1 tbsp', '7.1 g'],
		'coating::granulated white sugar': ['¾ cup', '149 g'],
		'coating::cinnamon': ['6 tbsp', '47 g'],
		'coating::cocoa powder': ['3 tbsp', '16 g'],
	},
};

describe('snickerdoodle golden rows', () => {
	const recipe = getRecipe('vegan-snickerdoodles')!;

	for (const [factor, expected] of Object.entries(GOLDEN)) {
		it(`matches all 12 rows at x${factor}`, () => {
			const rows = scaleRecipe(recipe, Number(factor)).rows;
			const actual = Object.fromEntries(rows.map((r) => [r.key, [r.us, r.metric]]));
			expect(actual).toEqual(expected);
		});
	}
});
