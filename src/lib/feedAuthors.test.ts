import { describe, expect, it } from 'vitest';
import { jsonFeedItemAuthors, rssCreatorElements, rssDcNamespace } from './feedAuthors';
import { getPosts } from './posts';
import { GET as rss } from '../routes/feed.xml/+server';
import { GET as jsonFeed } from '../routes/feed.json/+server';
import { GET as tagRss } from '../routes/blog/tag/[tag]/feed.xml/+server';

const coauthored = { authors: ['jesssullivan', 'kitpip'], author_slug: 'jesssullivan' };

describe('feed authors', () => {
	it('adds nothing for a Jess-only post', () => {
		for (const post of [{}, { author_slug: 'jesssullivan' }, { authors: ['jesssullivan'] }]) {
			expect(rssCreatorElements(post)).toEqual([]);
			expect(jsonFeedItemAuthors(post)).toEqual({});
		}
		expect(rssDcNamespace([{ author_slug: 'jesssullivan' }, {}])).toBe('');
	});

	it('names every author of a co-authored post, in order', () => {
		expect(rssDcNamespace([{}, coauthored])).toBe(' xmlns:dc="http://purl.org/dc/elements/1.1/"');
		expect(rssCreatorElements(coauthored)).toEqual([
			'<dc:creator><![CDATA[Jess Sullivan]]></dc:creator>',
			'<dc:creator><![CDATA[Kitpip]]></dc:creator>',
		]);
		expect(jsonFeedItemAuthors(coauthored)).toEqual({
			authors: [
				{
					name: 'Jess Sullivan',
					url: 'https://transscendsurvival.org/authors/jesssullivan',
					avatar: 'https://transscendsurvival.org/images/profile-avatar.jpg',
				},
				{
					name: 'Kitpip',
					url: 'https://transscendsurvival.org/authors/kitpip',
					avatar: 'https://transscendsurvival.org/images/authors/kitpip-placeholder.svg',
				},
			],
		});
	});

	it('fails on an unknown author', () => {
		expect(() => rssCreatorElements({ authors: ['jesssullivan', 'nobody'] })).toThrow(/unknown author/);
	});
});

describe('the built feeds while every published post is Jess-only', () => {
	it('keeps the RSS root element as it was at f9d2fd39 and names no creator', async () => {
		const posts = await getPosts();
		expect(posts.every((p) => !p.authors)).toBe(true);
		const head =
			'<?xml version="1.0" encoding="UTF-8"?>\n' +
			'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">\n';
		const xml = await (await rss()).text();
		expect(xml.startsWith(head)).toBe(true);
		expect(xml).not.toContain('dc:creator');
		const tag = await (await tagRss({ params: { tag: 'baking' } } as unknown as Parameters<typeof tagRss>[0])).text();
		expect(tag.startsWith(head)).toBe(true);
		expect(tag).not.toContain('dc:creator');
	});

	it('keeps JSON feed items to the keys they had at f9d2fd39', async () => {
		const feed = (await (await jsonFeed()).json()) as { items: Record<string, unknown>[] };
		for (const item of feed.items) {
			expect(Object.keys(item)).toEqual(['id', 'url', 'title', 'summary', 'content_text', 'date_published', 'tags']);
		}
	});
});
