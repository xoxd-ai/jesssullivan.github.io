import { formatTemp } from '@blog/recipe-core';
import { getPosts } from '$lib/posts';
import { recipes } from '$lib/recipes';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const posts = (await getPosts())
		.filter((p) => p.tags.some((t) => t.toLowerCase() === 'baking'))
		.map((post) => {
			const recipe = recipes[post.slug];
			return {
				slug: post.slug,
				title: post.title,
				date: post.date,
				description: post.description,
				thumbnail: post.thumbnail_image ?? post.feature_image ?? null,
				tags: post.tags.filter((t) => t !== 'baking' && t !== 'recipe').slice(0, 5),
				yieldText: recipe ? `Makes about ${recipe.yield.amount} ${recipe.yield.unit}` : null,
				ovenText: recipe?.oven ? formatTemp(recipe.oven.f) : null,
				scalable: Boolean(recipe),
			};
		});
	return { posts };
};
