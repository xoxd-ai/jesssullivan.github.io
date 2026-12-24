// Authors in the feeds, the way each format allows.
//
// RSS 2.0 <author> must hold an email address, so RSS items name their
// authors with Dublin Core <dc:creator>, one element per author. JSON Feed 1.1
// takes an item-level `authors` array of name, url and avatar.
//
// A post credited to Jess alone gets nothing extra: the channel and the JSON
// feed's top-level `authors` already name her, so those feeds keep their bytes.

import { authorPageUrl, avatarUrl, getAuthor, isDefaultAuthorList, postAuthorSlugs } from '$lib/authors';

type PostAuthors = { slug?: string; authors?: readonly string[]; author_slug?: string };

/** Names the post in an unknown-author error. */
function whereOf(post: PostAuthors): string {
	return post.slug ? `post "${post.slug}"` : 'post';
}

export const DC_NAMESPACE = 'http://purl.org/dc/elements/1.1/';

function creditedSlugs(post: PostAuthors): string[] | null {
	const slugs = postAuthorSlugs(post);
	return isDefaultAuthorList(slugs) ? null : slugs;
}

/** The xmlns:dc attribute, with its leading space, when any item needs it. */
export function rssDcNamespace(posts: readonly PostAuthors[]): string {
	return posts.some((post) => creditedSlugs(post)) ? ` xmlns:dc="${DC_NAMESPACE}"` : '';
}

/** One <dc:creator> per author, in credit order. Empty for a Jess-only post. */
export function rssCreatorElements(post: PostAuthors): string[] {
	const slugs = creditedSlugs(post);
	if (!slugs) return [];
	return slugs.map((slug) => `<dc:creator><![CDATA[${getAuthor(slug, whereOf(post)).name}]]></dc:creator>`);
}

export type JsonFeedAuthor = { name: string; url: string; avatar: string };

/** The JSON Feed item `authors` key, or nothing for a Jess-only post. */
export function jsonFeedItemAuthors(post: PostAuthors): { authors?: JsonFeedAuthor[] } {
	const slugs = creditedSlugs(post);
	if (!slugs) return {};
	return {
		authors: slugs.map((slug) => {
			const author = getAuthor(slug, whereOf(post));
			return { name: author.name, url: authorPageUrl(author), avatar: avatarUrl(author) };
		}),
	};
}
