<script lang="ts">
	// RecipeScaler.svelte — interactive batch scaler for a recipe ingredient list.
	// Svelte 5 runes; prerender-safe (no top-level window/document access).
	import { formatEighths, formatLegacyGrams, rowKey } from '@blog/recipe-core';

	type Ingredient = {
		qty: number; // base quantity in US/imperial unit
		unit?: string; // e.g. "cup", "tsp", "" for count items
		item: string; // e.g. "all-purpose flour"
		grams?: number; // optional metric mass for this base qty (enables US <-> metric)
		group?: string; // optional sub-list such as "coating"; rows key on group plus item
	};

	let {
		ingredients = [],
		title = 'Ingredients',
		scales = [0.5, 1, 2, 3]
	}: {
		ingredients?: Ingredient[];
		title?: string;
		scales?: number[];
	} = $props();

	let scale = $state(1);
	let metric = $state(false);

	// The formatters live in @blog/recipe-core. formatEighths and
	// formatLegacyGrams are this component's original output, kept byte for
	// byte so the gingersnap post renders as it did (RecipeScaler.test.ts).
	const formatUs = formatEighths;
	const formatMetric = formatLegacyGrams;

	function scaleLabel(s: number): string {
		if (s === 0.5) return '×½';
		return `×${s}`;
	}

	const rows = $derived(
		ingredients.map((ing) => {
			const key = rowKey(ing.group, ing.item);
			if (metric && typeof ing.grams === 'number') {
				return { key, item: ing.item, amount: formatMetric(ing.grams * scale), unit: '' };
			}
			return { key, item: ing.item, amount: formatUs(ing.qty * scale), unit: ing.unit ?? '' };
		})
	);

	const hasMetric = $derived(ingredients.some((i) => typeof i.grams === 'number'));
</script>

<div class="recipe-scaler card p-4 preset-outlined-surface-500 not-prose my-6">
	<div class="flex flex-wrap items-center justify-between gap-3 mb-3">
		<h3 class="text-lg font-semibold m-0">{title}</h3>
		<div class="flex items-center gap-2">
			<div class="flex gap-1" role="group" aria-label="Scale the batch quantity">
				{#each scales as s (s)}
					<button
						type="button"
						class="badge {scale === s ? 'preset-filled-primary-500' : 'preset-outlined-surface-500'}"
						aria-pressed={scale === s}
						aria-label={`Scale recipe ${scaleLabel(s)}`}
						onclick={() => (scale = s)}
					>
						{scaleLabel(s)}
					</button>
				{/each}
			</div>
			{#if hasMetric}
				<button
					type="button"
					class="badge preset-outlined-surface-500"
					aria-pressed={metric}
					aria-label="Toggle between US and metric units"
					onclick={() => (metric = !metric)}
				>
					{metric ? 'metric' : 'US'}
				</button>
			{/if}
		</div>
	</div>

	<table class="w-full text-sm">
		<caption class="sr-only">
			{title}, scaled {scaleLabel(scale)}, shown in {metric ? 'metric' : 'US'} units
		</caption>
		<thead>
			<tr class="text-surface-600-400 text-left">
				<th scope="col" class="py-1 pr-3 font-medium">Amount</th>
				<th scope="col" class="py-1 font-medium">Ingredient</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.key)}
				<tr class="border-t border-surface-300-700">
					<td class="py-1 pr-3 font-mono whitespace-nowrap">
						{row.amount}{row.unit ? ` ${row.unit}` : ''}
					</td>
					<td class="py-1">{row.item}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<p class="sr-only" aria-live="polite">
		Showing {scaleLabel(scale)} batch in {metric ? 'metric' : 'US'} units.
	</p>
</div>
