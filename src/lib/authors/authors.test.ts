import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
	authorJsonLd,
	authorSlugsOf,
	authors,
	defineAuthor,
	getAuthor,
	isDefaultAuthorList,
	joinNames,
	personJsonLd,
	postAuthorSlugs,
	resolveAuthors,
	type AuthorInput,
} from './index';

const here = fileURLToPath(new URL('./', import.meta.url));
const root = fileURLToPath(new URL('../../../', import.meta.url));

const valid: AuthorInput = {
	slug: 'test-author',
	name: 'Test Author',
	bio: 'A test.',
	avatar: { src: '/images/authors/test.svg', alt: 'Test', width: 10, height: 10 },
	links: [],
};

describe('the authors collection', () => {
	it('lists every author file in the folder', () => {
		const files = readdirSync(here)
			.filter((f) => f.endsWith('.ts') && !['index.ts', 'schema.ts'].includes(f) && !f.endsWith('.test.ts'))
			.map((f) => f.replace(/\.ts$/, ''))
			.sort();
		expect(Object.keys(authors).sort()).toEqual(files);
	});

	it('keys each author by the slug its file names', () => {
		for (const [slug, author] of Object.entries(authors)) expect(author.slug).toBe(slug);
	});

	it('has an avatar file on disk for every avatar under /images/authors/', () => {
		// Jess's avatar is the profile sidebar's image, checked in her own block below.
		for (const author of Object.values(authors)) {
			if (author.slug === 'jesssullivan') continue;
			expect(author.avatar.src.startsWith('/images/authors/')).toBe(true);
			expect(() => readFileSync(root + 'static' + author.avatar.src)).not.toThrow();
		}
	});
});

describe('defineAuthor', () => {
	it('accepts a valid author and freezes it', () => {
		expect(Object.isFrozen(defineAuthor(valid))).toBe(true);
	});

	const bad: Array<[string, Partial<AuthorInput>, RegExp]> = [
		['a slug that is not kebab case', { slug: 'Test_Author' }, /kebab case/],
		['an empty name', { name: ' ' }, /name is empty/],
		['an empty bio', { bio: '' }, /bio is empty/],
		['markup in the bio', { bio: '<b>hi</b>' }, /plain text/],
		['a long bio', { bio: 'x'.repeat(281) }, /over 280/],
		['an avatar off the site', { avatar: { ...valid.avatar, src: 'https://x.test/a.png' } }, /site image path/],
		['an avatar with no alt', { avatar: { ...valid.avatar, alt: ' ' } }, /alt text/],
		['an avatar with no size', { avatar: { ...valid.avatar, width: 0 } }, /width and a height/],
		['a placeholder not named as one', { avatar: { ...valid.avatar, placeholder: true } }, /say placeholder/],
		['an http link', { links: [{ label: 'x', url: 'http://x.test' }] }, /https/],
		['a bad fediverse handle', { fediverse: { handle: 'kitpip', url: 'https://x.test/@k' } }, /@name@host/],
	];
	for (const [what, patch, message] of bad) {
		it(`refuses ${what}`, () => {
			expect(() => defineAuthor({ ...valid, ...patch })).toThrow(message);
		});
	}
});

describe('authorSlugsOf', () => {
	it('defaults a post with no author keys to Jess', () => {
		expect(authorSlugsOf({})).toEqual(['jesssullivan']);
	});

	it('reads the older single author_slug key', () => {
		expect(authorSlugsOf({ author_slug: 'jesssullivan' })).toEqual(['jesssullivan']);
	});

	it('keeps the order of an authors list', () => {
		expect(authorSlugsOf({ authors: ['kitpip', 'jesssullivan'] })).toEqual(['kitpip', 'jesssullivan']);
	});

	it('fails on an unknown slug in either key', () => {
		expect(() => authorSlugsOf({ authors: ['jesssullivan', 'nobody'] })).toThrow(/unknown author "nobody"/);
		expect(() => authorSlugsOf({ author_slug: 'guest-author' })).toThrow(/unknown author "guest-author"/);
	});

	it('names the post file in an unknown-slug error', () => {
		const where = 'src/posts/2026-12-23-braided-onion-bread.md';
		expect(() => authorSlugsOf({ authors: ['jesssullivan', 'nobody'] }, where)).toThrow(
			`${where}: unknown author "nobody"`,
		);
		expect(() => authorSlugsOf({ author_slug: 'nobody' }, where)).toThrow(`${where}: unknown author "nobody"`);
		expect(() => resolveAuthors({ authors: ['nobody'] }, where)).toThrow(`${where}: unknown author "nobody"`);
		expect(() => getAuthor('nobody', where)).toThrow(`${where}: unknown author "nobody"`);
	});

	it('fails on a repeat, an empty list, a non-list, both keys or too many', () => {
		expect(() => authorSlugsOf({ authors: ['kitpip', 'kitpip'] })).toThrow(/repeats/);
		expect(() => authorSlugsOf({ authors: [] })).toThrow(/non-empty list/);
		expect(() => authorSlugsOf({ authors: 'kitpip' })).toThrow(/non-empty list/);
		expect(() => authorSlugsOf({ authors: ['kitpip'], author_slug: 'jesssullivan' })).toThrow(/not both/);
		expect(() => authorSlugsOf({ authors: ['a', 'b', 'c', 'd', 'e'] })).toThrow();
	});

	it('takes a loaded post authors list over its defaulted author_slug', () => {
		expect(postAuthorSlugs({ author_slug: 'jesssullivan' })).toEqual(['jesssullivan']);
		expect(postAuthorSlugs({ authors: ['jesssullivan', 'kitpip'], author_slug: 'jesssullivan' })).toEqual([
			'jesssullivan',
			'kitpip',
		]);
	});
});

describe('every post in src/posts', () => {
	// The same flat key: value reading as scripts/lib/frontmatter.mts.
	function authorKeys(raw: string): { authors?: unknown; author_slug?: unknown } {
		const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
		const out: { authors?: unknown; author_slug?: unknown } = {};
		for (const line of block.split('\n')) {
			const m = line.trim().match(/^(authors|author_slug):\s*(.*)$/);
			if (!m) continue;
			out[m[1] as 'authors' | 'author_slug'] = JSON.parse(m[2]);
		}
		return out;
	}

	const postsDir = root + 'src/posts/';
	for (const file of readdirSync(postsDir).filter((f) => /\.(md|svx)$/.test(f))) {
		it(`${file} names known authors`, () => {
			expect(() => authorSlugsOf(authorKeys(readFileSync(postsDir + file, 'utf8')), file)).not.toThrow();
		});
	}
});

describe('joinNames', () => {
	it('joins with "and" and no comma before the final and', () => {
		expect(joinNames([])).toBe('');
		expect(joinNames(['Jess'])).toBe('Jess');
		expect(joinNames(['Jess', 'Kitpip'])).toBe('Jess and Kitpip');
		expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C');
		expect(joinNames(['A', 'B', 'C', 'D'])).toBe('A, B, C and D');
	});
});

describe('JSON-LD author', () => {
	it('keeps the exact Person every post published before authors existed', () => {
		// The literal from BlogArticle.svelte and recipes/jsonLd.ts at f9d2fd39.
		const before = { '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' };
		expect(JSON.stringify(authorJsonLd(resolveAuthors({})))).toBe(JSON.stringify(before));
		expect(JSON.stringify(authorJsonLd(resolveAuthors({ author_slug: 'jesssullivan' })))).toBe(JSON.stringify(before));
	});

	it('is an array of Person in credit order for a co-authored post', () => {
		expect(authorJsonLd(resolveAuthors({ authors: ['jesssullivan', 'kitpip'] }))).toEqual([
			{ '@type': 'Person', name: 'Jess Sullivan', url: 'https://github.com/Jesssullivan' },
			{ '@type': 'Person', name: 'Kitpip', url: 'https://transscendsurvival.org/authors/kitpip' },
		]);
	});

	it('gives an author with no personUrl the author page', () => {
		expect(personJsonLd(getAuthor('kitpip')).url).toBe('https://transscendsurvival.org/authors/kitpip');
	});
});

describe('isDefaultAuthorList', () => {
	it('is true only for Jess alone', () => {
		expect(isDefaultAuthorList(['jesssullivan'])).toBe(true);
		expect(isDefaultAuthorList([getAuthor('jesssullivan')])).toBe(true);
		expect(isDefaultAuthorList(['kitpip'])).toBe(false);
		expect(isDefaultAuthorList(['jesssullivan', 'kitpip'])).toBe(false);
	});
});

describe('the Kitpip author file', () => {
	const kitpip = getAuthor('kitpip');

	it('says only what Jess has said: a credited co-author', () => {
		expect(kitpip.name).toBe('Kitpip');
		expect(kitpip.bio).toBe('A credited co-author.');
		expect(kitpip.links).toEqual([]);
		expect(kitpip.fediverse).toBeUndefined();
		expect(kitpip.personUrl).toBeUndefined();
	});

	it('uses a named placeholder avatar, an original SVG with no outside art', () => {
		expect(kitpip.avatar.placeholder).toBe(true);
		expect(kitpip.avatar.src).toBe('/images/authors/kitpip-placeholder.svg');
		const svg = readFileSync(root + 'static' + kitpip.avatar.src, 'utf8');
		expect(svg).toMatch(/^<svg /);
		expect(svg).not.toMatch(/<image|<use|<text|href=|url\(|<script|<foreignObject/i);
	});
});

describe('the Jess author file', () => {
	it('reuses what the site already publishes about Jess', () => {
		const jess = getAuthor('jesssullivan');
		const sidebar = readFileSync(root + 'src/lib/components/ProfileSidebar.svelte', 'utf8');
		expect(sidebar).toContain(`Full stack engineer, musician, birdwatcher`);
		expect(jess.bio).toBe('Full stack engineer, musician, birdwatcher.');
		expect(sidebar).toContain(`src="${jess.avatar.src}"`);
		expect(jess.links.map((l) => l.url)).toEqual([
			'https://transscendsurvival.org/about',
			'https://github.com/Jesssullivan',
		]);
		expect(jess.fediverse).toBeUndefined();
	});
});
