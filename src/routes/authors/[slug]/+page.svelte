<script lang="ts">
	import type { PageData } from './$types';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import { authorPageUrl, avatarUrl, personJsonLd } from '$lib/authors';

	let { data }: { data: PageData } = $props();

	const author = $derived(data.author);
	const pageUrl = $derived(authorPageUrl(author));
	const title = $derived(`${author.name} | transscendsurvival.org`);
	// "<" is escaped so author text can never close the tag early.
	const jsonLdScript = $derived(
		'<' +
			'script type="application/ld+json">' +
			JSON.stringify({
				'@context': 'https://schema.org',
				'@type': 'ProfilePage',
				url: pageUrl,
				mainEntity: {
					...personJsonLd(author),
					description: author.bio,
					image: avatarUrl(author),
				},
			}).replace(/</g, '\\u003c') +
			'</' +
			'script>',
	);

	function formatDate(date: string): string {
		return new Date(date).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			timeZone: 'UTC',
		});
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={author.bio} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={author.bio} />
	<meta property="og:type" content="profile" />
	<meta property="og:url" content={pageUrl} />
	<meta property="og:site_name" content="transscendsurvival.org" />
	<meta property="og:image" content={avatarUrl(author)} />
	<link rel="canonical" href={pageUrl} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- self-constructed JSON-LD from committed author files -->
	{@html jsonLdScript}
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-3xl">
	<Breadcrumbs
		crumbs={[
			{ label: 'Home', href: '/' },
			{ label: 'Blog', href: '/blog' },
			{ label: author.name, href: `/authors/${author.slug}` },
		]}
	/>
	<header class="mt-4 mb-8 flex items-center gap-4" data-author-header>
		<img
			src={author.avatar.src}
			alt={author.avatar.alt}
			width="96"
			height="96"
			class="h-24 w-24 flex-none rounded-full object-cover"
		/>
		<div class="min-w-0">
			<h1 class="text-3xl font-bold">{author.name}</h1>
			<p class="mt-1 text-surface-600-400" data-author-bio>{author.bio}</p>
			{#if author.links.length || author.fediverse}
				<ul class="mt-2 flex flex-wrap gap-3 text-sm" aria-label="Links for {author.name}">
					{#each author.links as link (link.url)}
						<li><a class="anchor" href={link.url}>{link.label}</a></li>
					{/each}
					{#if author.fediverse}
						<li><a class="anchor" href={author.fediverse.url}>{author.fediverse.handle}</a></li>
					{/if}
				</ul>
			{/if}
		</div>
	</header>

	<section aria-labelledby="author-posts-heading">
		<h2 id="author-posts-heading" class="text-xl font-semibold mb-4">Posts</h2>
		<ul class="space-y-4" data-author-posts>
			{#each data.posts as post (post.slug)}
				<li>
					<a href="/blog/{post.slug}" class="anchor font-medium">{post.title}</a>
					<time class="block text-xs text-surface-500" datetime={post.date}>{formatDate(post.date)}</time>
				</li>
			{/each}
		</ul>
	</section>
</div>
