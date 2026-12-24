import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { entries, load } from './+page';
import AuthorPage from './+page.svelte';

type Loaded = Exclude<Awaited<ReturnType<typeof load>>, void>;

async function loadFor(slug: string): Promise<Loaded> {
	return (await load({ params: { slug } } as unknown as Parameters<typeof load>[0])) as Loaded;
}

describe('author pages', () => {
	it('prerender only for an author with a published post', async () => {
		// The only post crediting Kitpip is the unpublished bread draft.
		expect(await entries()).toEqual([{ slug: 'jesssullivan' }]);
	});

	it('answer 404 for Kitpip until a credited post is published, and for an unknown slug', async () => {
		await expect(loadFor('kitpip')).rejects.toMatchObject({ status: 404 });
		await expect(loadFor('nobody')).rejects.toMatchObject({ status: 404 });
	});

	it('show the bio, the avatar with its alt text and the author posts', async () => {
		const data = await loadFor('jesssullivan');
		expect(data.posts.length).toBeGreaterThan(50);
		const { head, body } = render(AuthorPage, { props: { data } as never });
		expect(body).toContain('<h1 class="text-3xl font-bold">Jess Sullivan</h1>');
		expect(body).toContain('Full stack engineer, musician, birdwatcher.');
		expect(body).toMatch(/<img src="\/images\/profile-avatar\.jpg" alt="Jess Sullivan" width="96" height="96"/);
		expect(body).toContain(`href="/blog/${data.posts[0].slug}"`);
		expect(head).toContain('<link rel="canonical" href="https://transscendsurvival.org/authors/jesssullivan"/>');
		expect(head).toContain('"@type":"ProfilePage"');
	});
});
