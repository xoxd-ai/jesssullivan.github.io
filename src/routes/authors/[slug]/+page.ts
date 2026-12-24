import { error } from '@sveltejs/kit';
import { authors, getAuthor, postAuthorSlugs } from '$lib/authors';
import { getPosts } from '$lib/posts';
import type { EntryGenerator, PageLoad } from './$types';

// An author page exists only for an author with at least one published post,
// so a credit on a draft puts nothing on the site.
async function postsBy(slug: string) {
	return (await getPosts()).filter((post) => postAuthorSlugs(post).includes(slug));
}

export const entries: EntryGenerator = async () => {
	const out: { slug: string }[] = [];
	for (const slug of Object.keys(authors)) {
		if ((await postsBy(slug)).length) out.push({ slug });
	}
	return out;
};

export const load: PageLoad = async ({ params }) => {
	if (!authors[params.slug]) throw error(404, 'Author not found');
	const posts = await postsBy(params.slug);
	if (!posts.length) throw error(404, 'Author not found');
	return {
		author: getAuthor(params.slug, `author page "${params.slug}"`),
		posts: posts.map((post) => ({
			slug: post.slug,
			title: post.title,
			date: post.date,
			description: post.description,
		})),
	};
};
