// The authors collection: one file per author in this folder, listed below.
//
// The list is written out rather than globbed so build scripts run under tsx
// can read it too (scripts/generate-search-index.mts checks every post's
// authors before the build). authors.test.ts fails when a file in this folder
// is missing from the list.
//
// A post names its authors in front matter, in order:
//   authors: ["jesssullivan", "kitpip"]
// or with the older single key, author_slug. With neither it is Jess's post.
// An unknown slug throws, so it fails the search index step and the prerender.

import jesssullivan from './jesssullivan';
import kitpip from './kitpip';
import { SITE, type Author } from './schema';

export { defineAuthor, SITE, type Author, type AuthorAvatar, type AuthorInput, type AuthorLink } from './schema';

const ALL: readonly Author[] = [jesssullivan, kitpip];

export const DEFAULT_AUTHOR_SLUG = 'jesssullivan';
export const MAX_AUTHORS = 4;

export const authors: Readonly<Record<string, Author>> = Object.freeze(
	Object.fromEntries(ALL.map((author) => [author.slug, author])),
);

if (Object.keys(authors).length !== ALL.length) throw new Error('two author files share a slug');
if (!authors[DEFAULT_AUTHOR_SLUG]) throw new Error(`the default author "${DEFAULT_AUTHOR_SLUG}" has no file`);

/**
 * The author with this slug. Throws on an unknown slug. `where` names the post
 * file or post the slug came from, so the error says which file to fix.
 */
export function getAuthor(slug: string, where?: string): Author {
	const author = authors[slug];
	if (!author) {
		const prefix = where ? `${where}: ` : '';
		throw new Error(`${prefix}unknown author "${slug}". Add src/lib/authors/${slug}.ts or fix the post's front matter`);
	}
	return author;
}

export type AuthorFrontmatter = { authors?: unknown; author_slug?: unknown };

/**
 * The ordered author slugs a post's front matter names. Throws when the value
 * is malformed, repeats a slug, lists more than MAX_AUTHORS, names an unknown
 * author or sets both keys.
 */
export function authorSlugsOf(meta: AuthorFrontmatter, where = 'post'): string[] {
	const list = meta.authors;
	const single = meta.author_slug;
	if (list !== undefined && list !== null) {
		if (single !== undefined && single !== null) {
			throw new Error(`${where}: set authors or author_slug, not both`);
		}
		if (!Array.isArray(list) || list.length === 0 || !list.every((s) => typeof s === 'string' && s.trim())) {
			throw new Error(`${where}: authors must be a non-empty list of author slugs`);
		}
		const slugs = list.map((s: string) => s.trim());
		if (new Set(slugs).size !== slugs.length) throw new Error(`${where}: authors repeats a slug`);
		if (slugs.length > MAX_AUTHORS) throw new Error(`${where}: at most ${MAX_AUTHORS} authors`);
		for (const slug of slugs) getAuthor(slug, where);
		return slugs;
	}
	if (single !== undefined && single !== null) {
		if (typeof single !== 'string' || !single.trim()) throw new Error(`${where}: author_slug must be a string`);
		getAuthor(single.trim(), where);
		return [single.trim()];
	}
	return [DEFAULT_AUTHOR_SLUG];
}

/** The resolved authors of a post, in order. Throws like authorSlugsOf. */
export function resolveAuthors(meta: AuthorFrontmatter, where?: string): Author[] {
	return authorSlugsOf(meta, where).map((slug) => getAuthor(slug, where));
}

/** True when the list is Jess alone, the credit every post had before authors existed. */
export function isDefaultAuthorList(list: readonly (Author | string)[]): boolean {
	if (list.length !== 1) return false;
	const only = list[0];
	return (typeof only === 'string' ? only : only.slug) === DEFAULT_AUTHOR_SLUG;
}

/** "A", "A and B", "A, B and C". No comma before the final and. */
export function joinNames(names: readonly string[]): string {
	if (names.length === 0) return '';
	if (names.length === 1) return names[0];
	return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function authorPath(author: Author | string): string {
	return `/authors/${typeof author === 'string' ? author : author.slug}`;
}

export function authorPageUrl(author: Author | string): string {
	return `${SITE}${authorPath(author)}`;
}

export function avatarUrl(author: Author): string {
	return `${SITE}${author.avatar.src}`;
}

/** A schema.org Person node. Key order matches what posts published before authors existed. */
export function personJsonLd(author: Author): { '@type': 'Person'; name: string; url: string } {
	return { '@type': 'Person', name: author.name, url: author.personUrl ?? authorPageUrl(author) };
}

/**
 * The schema.org `author` value: one Person for a single author, an array of
 * Person in credit order for a co-authored post.
 */
export function authorJsonLd(
	list: readonly Author[],
): ReturnType<typeof personJsonLd> | ReturnType<typeof personJsonLd>[] {
	if (list.length === 0) throw new Error('a post has at least one author');
	return list.length === 1 ? personJsonLd(list[0]) : list.map(personJsonLd);
}

/**
 * The author slugs of a loaded post. src/lib/posts.ts fills author_slug with
 * the default, so a post's `authors` list wins over it here.
 */
export function postAuthorSlugs(post: { authors?: readonly string[]; author_slug?: string }): string[] {
	if (post.authors?.length) return [...post.authors];
	return [post.author_slug ?? DEFAULT_AUTHOR_SLUG];
}
