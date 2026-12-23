import { getPosts } from '$lib/posts';
import { authors, postAuthorSlugs } from '$lib/authors';

export const prerender = true;

export async function GET() {
	const posts = await getPosts();
	const site = 'https://transscendsurvival.org';

	const staticPages = ['/about', '/baking', '/blog', '/cv', '/music'];
	// An author page exists only for an author with a published post.
	const credited = new Set(posts.flatMap((post) => postAuthorSlugs(post)));
	const authorPages = Object.keys(authors)
		.filter((slug) => credited.has(slug))
		.map((slug) => `/authors/${slug}`);

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${[...staticPages, ...authorPages]
		.map(
			(path) => `<url>
    <loc>${site}${path}</loc>
    <changefreq>${path === '/blog' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${path === '/blog' ? '1.0' : '0.8'}</priority>
  </url>`
		)
		.join('\n  ')}
  ${posts
		.filter((p) => p.published)
		.map(
			(post) => `<url>
    <loc>${site}/blog/${post.slug}</loc>
    <lastmod>${new Date(post.date).toISOString().split('T')[0]}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.6</priority>
  </url>`
		)
		.join('\n  ')}
</urlset>`;

	return new Response(xml.trim(), {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
}
