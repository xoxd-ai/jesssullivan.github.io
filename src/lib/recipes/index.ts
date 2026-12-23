// Recipe sidecars, one TypeScript file per post, keyed by post slug.
//
// Recipe data lives here and not in post frontmatter: the frontmatter parser
// reads flat key: value lines only, and the mdsvex brace escaper rewrites
// object literals in post text. A post renders its recipe with
// <RecipeCard slug="..." />, which is brace free.

import type { Recipe } from '@blog/recipe-core';

const modules = import.meta.glob<{ default: Recipe }>(['./*.ts', '!./index.ts', '!./*.test.ts', '!./jsonLd.ts'], {
	eager: true,
});

export const recipes: Readonly<Record<string, Recipe>> = Object.freeze(
	Object.fromEntries(Object.values(modules).map((mod) => [mod.default.slug, mod.default])),
);

export function getRecipe(slug: string): Recipe | undefined {
	return recipes[slug];
}
