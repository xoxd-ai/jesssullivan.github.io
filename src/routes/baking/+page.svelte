<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();

	const description =
		'Jess Sullivan’s baking recipes, mostly egg-free and dairy-free, with batch scaling and gram weights.';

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
	<title>Baking | transscendsurvival.org</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="Baking | transscendsurvival.org" />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://transscendsurvival.org/baking" />
	<meta property="og:image" content="https://transscendsurvival.org/images/header.png" />
	<meta property="og:site_name" content="transscendsurvival.org" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:image" content="https://transscendsurvival.org/images/header.png" />
	<link rel="canonical" href="https://transscendsurvival.org/baking" />
	<link rel="alternate" type="application/rss+xml" title="Baking posts" href="/blog/tag/baking/feed.xml" />
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-3xl">
	<h1 class="text-3xl font-bold mb-2">Baking</h1>
	<p class="text-surface-500 mb-2">
		Recipes I bake, mostly egg-free and dairy-free. A post with a batch scaler lets you halve, double or triple the
		recipe, and it shows gram weights.
	</p>
	<p class="text-sm mb-8">
		<a class="anchor" href="/blog/tag/baking/feed.xml">RSS feed for baking posts</a>
	</p>

	{#if data.posts.length === 0}
		<p class="text-surface-500">No baking posts yet.</p>
	{:else}
		<ul class="space-y-6" aria-label="Baking posts">
			{#each data.posts as post (post.slug)}
				<li>
					<article class="card glass p-6 hover:ring-2 ring-primary-500 transition-all">
						<a href="/blog/{post.slug}" class="flex gap-4">
							{#if post.thumbnail}
								<img
									src={post.thumbnail}
									alt=""
									width="96"
									height="96"
									loading="lazy"
									class="h-24 w-24 flex-none rounded object-cover"
								/>
							{/if}
							<div class="min-w-0">
								<time class="text-sm text-surface-500" datetime={post.date}>{formatDate(post.date)}</time>
								<h2 class="text-xl font-semibold mt-1">{post.title}</h2>
								{#if post.yieldText || post.ovenText}
									<p class="text-sm mt-1">
										{#if post.yieldText}{post.yieldText}.{/if}
										{#if post.ovenText}Oven {post.ovenText}.{/if}
										{#if post.scalable}Batch scaler inside.{/if}
									</p>
								{/if}
								{#if post.description}
									<p class="text-surface-600-400 mt-2 line-clamp-3">{post.description}</p>
								{/if}
							</div>
						</a>
					</article>
				</li>
			{/each}
		</ul>
	{/if}
</div>
