import { describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import BlogArticle from './BlogArticle.svelte';

// The sidebar reads static/profile/facts.json, which the Bazel Vitest
// workspace does not carry. It holds no author output, so it is stubbed.
vi.mock('./ProfileSidebar.svelte', async () => ({
	default: (await import('./__fixtures__/EmptyStub.svelte')).default,
}));

// BlogArticle's author output for a single-author post and a co-authored one.
// The single-author case is a golden: the JSON-LD string is built from the
// literal object BlogArticle.svelte carried at f9d2fd39, before authors existed.

function data(metadata: Record<string, unknown>) {
	return {
		content: null,
		metadata: {
			title: 'A post',
			slug: 'a-post',
			date: '2026-01-02',
			description: 'About a post.',
			tags: ['one', 'two'],
			published: true,
			...metadata,
		},
		reading_time: 3,
		prev: null,
		next: null,
		relatedPosts: [],
		brokerSlug: 'a-post',
		brokerOnly: false,
	};
}

function jsonLdBlocks(head: string): unknown[] {
	return [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}

function goldenBlogPosting(): string {
	// Copied from BlogArticle.svelte at f9d2fd39, with the fixture's values.
	return (
		'<' +
		'script type="application/ld+json">' +
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: 'A post',
			datePublished: '2026-01-02',
			dateModified: '2026-01-02',
			author: { '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' },
			publisher: { '@type': 'Person', name: 'Jess Sullivan' },
			url: `https://transscendsurvival.org/blog/a-post`,
			image: 'https://transscendsurvival.org/images/header.png',
			mainEntityOfPage: {
				'@type': 'WebPage',
				'@id': `https://transscendsurvival.org/blog/a-post`,
			},
			description: 'About a post.',
			keywords: 'one, two',
		}) +
		'</' +
		'script>'
	);
}

describe('BlogArticle authors', () => {
	for (const [label, meta] of [
		['no author key', {}],
		['author_slug: jesssullivan', { author_slug: 'jesssullivan' }],
		['authors: [jesssullivan]', { authors: ['jesssullivan'] }],
	] as const) {
		it(`keeps a Jess-only post (${label}) as it was: same JSON-LD bytes, same meta, no byline`, () => {
			const { head, body } = render(BlogArticle, { props: { data: data(meta) } });
			expect(head).toContain(goldenBlogPosting());
			expect(head).toContain('<meta property="article:author" content="Jess Sullivan"/>');
			expect(body).not.toContain('data-byline');
			expect(body).not.toContain('/authors/');
		});
	}

	it('gives a co-authored post a byline and a JSON-LD author array', () => {
		const { head, body } = render(BlogArticle, {
			props: { data: data({ authors: ['jesssullivan', 'kitpip'] }) },
		});
		expect(body).toContain('data-byline');
		expect(body).toContain('href="/authors/jesssullivan"');
		expect(body).toContain('href="/authors/kitpip"');
		expect(head).toContain('<meta property="article:author" content="Jess Sullivan and Kitpip"/>');
		const posting = jsonLdBlocks(head).find((b) => (b as { '@type': string })['@type'] === 'BlogPosting') as {
			author: unknown;
			publisher: unknown;
		};
		expect(posting.author).toEqual([
			{ '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' },
			{ '@type': 'Person', name: 'Kitpip', url: 'https://transscendsurvival.org/authors/kitpip' },
		]);
		expect(posting.publisher).toEqual({ '@type': 'Person', name: 'Jess Sullivan' });
	});

	it('fails the render on an unknown author', () => {
		// render() is lazy: reading body runs the component.
		expect(() => render(BlogArticle, { props: { data: data({ authors: ['nobody'] }) } }).body).toThrow(
			/unknown author "nobody"/,
		);
	});
});
