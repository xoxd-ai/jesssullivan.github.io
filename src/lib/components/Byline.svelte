<script lang="ts">
	// Byline.svelte: a post's authors, each avatar and name linking to the
	// author page. The text reads "By Jess Sullivan and Kitpip", or
	// "By A, B and C", with no comma before the final and (joinNames).
	// Plain links and fixed-size images: it needs no JavaScript, and each
	// avatar reserves its box before it loads, so nothing shifts.
	// Each avatar has empty alt text because the same link shows the name.
	// A screen reader then reads the name once, not twice (WCAG technique H2).
	// The author page, which shows the avatar alone, keeps the avatar's alt.
	import { authorPath, type Author } from '$lib/authors';

	let { authors }: { authors: readonly Author[] } = $props();

	function separator(i: number, count: number): string {
		if (i === count - 1) return '';
		return i === count - 2 ? ' and ' : ', ';
	}
</script>

{#if authors.length}
	<p class="byline mt-3 text-sm leading-8" data-byline>
		By {#each authors as author, i (author.slug)}<a
				href={authorPath(author)}
				rel="author"
				class="inline-flex items-center gap-1.5 align-middle rounded-full pr-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
				><img
					src={author.avatar.src}
					alt=""
					width="28"
					height="28"
					class="h-7 w-7 flex-none rounded-full object-cover"
					decoding="async"
				/><span class="font-medium">{author.name}</span></a
			>{separator(i, authors.length)}{/each}
	</p>
{/if}
