import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { bakersPercent, scaleRecipe } from '@blog/recipe-core';
import { recipes } from './index';
import { recipeJsonLd } from './jsonLd';
import braid from './drafts/braided-onion-bread';
import RecipeCard from '$lib/components/RecipeCard.svelte';
import { authorJsonLd, resolveAuthors } from '$lib/authors';
import { getPosts } from '$lib/posts';
import { GET as rss } from '../../routes/feed.xml/+server';
import { GET as jsonFeed } from '../../routes/feed.json/+server';

// The braided onion bread is a DRAFT: not test baked, published: false.
// These tests hold that nothing of it reaches the built site, the feeds, the
// search index or the posts projection until Jess publishes it.

const root = fileURLToPath(new URL('../../../', import.meta.url));
const postFile = root + 'src/posts/2026-12-23-braided-onion-bread.md';
const post = readFileSync(postFile, 'utf8');
const front = post.match(/^---\n([\s\S]*?)\n---/)![1];
const SLUG = 'braided-onion-bread';

describe('the braided onion bread draft', () => {
	it('is unpublished and credited to Jess and Kitpip, in that order', () => {
		expect(front).toMatch(/^published: false$/m);
		expect(front).toMatch(/^slug: "braided-onion-bread"$/m);
		expect(front).toMatch(/^authors: \["jesssullivan", "kitpip"\]$/m);
		expect(post).toContain(`<RecipeCard slug="${SLUG}" />`);
		expect(post).toContain('Not test baked yet.');
		expect(post).not.toMatch(/\u2014/);
	});

	it('keeps its sidecar out of the recipes map, so no bundle carries its text', () => {
		expect(recipes[SLUG]).toBeUndefined();
		expect(existsSync(root + `src/lib/recipes/${SLUG}.ts`)).toBe(false);
		const { body } = render(RecipeCard, { props: { slug: SLUG } });
		expect(body).not.toContain('onion');
	});

	it('is not in the search index, the post list, the feeds or the posts projection', async () => {
		const index = readFileSync(root + 'static/search-index.json', 'utf8');
		expect(index).not.toContain(SLUG);
		expect((await getPosts()).some((p) => p.slug === SLUG)).toBe(false);
		expect(await (await rss()).text()).not.toContain(SLUG);
		expect(await (await jsonFeed()).text()).not.toContain(SLUG);
		const projection = readFileSync(root + 'src/lib/data/posts-projection.v1.json', 'utf8');
		expect(projection).not.toContain(SLUG);
		const loaders = readFileSync(root + 'src/lib/data/blog-post-loaders.generated.ts', 'utf8');
		expect(loaders).not.toContain(SLUG);
	});

	it('is on the publication holds list, so the post route answers 404', () => {
		const holds = JSON.parse(readFileSync(root + 'static/blog-publication-holds.json', 'utf8')) as string[];
		expect(holds).toContain(SLUG);
	});
});

describe('the braided onion bread sidecar', () => {
	it('is a valid bread recipe at 58 percent water', () => {
		expect(braid.slug).toBe(SLUG);
		expect(braid.kind).toBe('bread');
		expect(braid.source.kind).toBe('original');
		const base = scaleRecipe(braid, 1);
		const percent = Object.fromEntries(bakersPercent(base.rows).map((p) => [p.item, p.percent]));
		expect(percent['bread flour']).toBe(100);
		expect(percent['warm water']).toBe(58);
		expect(percent['fine salt']).toBe(2);
		expect(percent['instant yeast']).toBe(1.2);
	});

	it('doubles cleanly', () => {
		const rows = scaleRecipe(braid, 2).rows;
		expect(rows.find((r) => r.item === 'bread flour')?.grams).toBe(1000);
	});

	it('carries both authors into its Recipe JSON-LD and claims no outside origin', () => {
		const ld = recipeJsonLd(braid, { author: authorJsonLd(resolveAuthors({ authors: ['jesssullivan', 'kitpip'] })) });
		expect(ld.author).toEqual([
			{ '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' },
			{ '@type': 'Person', name: 'Kitpip', url: 'https://transscendsurvival.org/authors/kitpip' },
		]);
		expect(ld).not.toHaveProperty('isBasedOn');
		expect(ld).not.toHaveProperty('citation');
	});

	it('keeps the default Recipe JSON-LD author when none is passed', () => {
		expect(recipeJsonLd(braid).author).toEqual({
			'@type': 'Person',
			name: 'Jess Sullivan',
			url: 'https://github.com/Jesssullivan',
		});
	});
});
