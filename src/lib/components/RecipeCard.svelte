<script lang="ts">
	// RecipeCard.svelte: a recipe sidecar (src/lib/recipes) rendered for a post.
	// Takes one brace-free prop, so an mdsvex post can use it directly:
	//   <RecipeCard slug="vegan-snickerdoodles" />
	// The prerendered page shows the base batch in US measures with weights.
	// The batch controls appear after hydration.
	import { onMount } from 'svelte';
	import { bakersPercent, formatTemp, scaleRecipe, type ScaledRow } from '@blog/recipe-core';
	import { getRecipe } from '$lib/recipes';

	let { slug }: { slug: string } = $props();

	const recipe = $derived(getRecipe(slug));
	const presets = [
		{ factor: 0.5, label: 'Half' },
		{ factor: 1, label: 'Single' },
		{ factor: 2, label: 'Double' },
		{ factor: 3, label: 'Triple' },
	];

	let choice = $state('1');
	let custom = $state(1.5);
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});

	const factor = $derived(choice === 'custom' ? (custom > 0 && Number.isFinite(custom) ? custom : 1) : Number(choice));
	const scaled = $derived(recipe ? scaleRecipe(recipe, factor) : null);
	const groups = $derived.by(() => {
		const out: Array<{ name: string; rows: ScaledRow[] }> = [];
		for (const row of scaled?.rows ?? []) {
			const last = out.at(-1);
			if (last && last.name === row.group) last.rows.push(row);
			else out.push({ name: row.group, rows: [row] });
		}
		return out;
	});
	const percents = $derived(
		recipe?.kind === 'bread' && scaled
			? Object.fromEntries(bakersPercent(scaled.rows).map((p) => [p.key, p.percent]))
			: null,
	);
	const batchName = $derived(presets.find((p) => p.factor === factor)?.label.toLowerCase() ?? `${factor} times`);
	const yieldText = $derived(scaled ? `about ${Math.round(scaled.yieldAmount)} ${scaled.yieldUnit}` : '');
	const anyApprox = $derived(scaled?.rows.some((r) => r.gramsApprox) ?? false);
	const fieldId = $derived(`recipe-${slug}`);
</script>

{#if recipe && scaled}
	<section class="recipe-card card p-4 preset-outlined-surface-500 not-prose my-6" aria-labelledby="{fieldId}-title">
		<h3 id="{fieldId}-title" class="m-0 text-lg font-semibold">{recipe.name}</h3>
		<p class="mt-1 mb-3 text-sm text-surface-600-400">
			Makes {yieldText}.
			{#if recipe.oven}Oven {formatTemp(recipe.oven.f)}.{/if}
		</p>

		<!-- Each radio is sr-only, so its badge carries the focus ring (WCAG 2.4.7). -->
		<fieldset class="mb-3 flex flex-wrap items-center gap-2" hidden={!hydrated} data-recipe-controls>
			<legend class="mb-1 text-sm font-medium">Batch size</legend>
			{#each presets as p (p.factor)}
				<label
					class="badge cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-500 {choice ===
					String(p.factor)
						? 'preset-filled-primary-500'
						: 'preset-outlined-surface-500'}"
				>
					<input class="sr-only" type="radio" name="{fieldId}-batch" value={String(p.factor)} bind:group={choice} />
					{p.label}
				</label>
			{/each}
			<label
				class="badge cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-500 {choice ===
				'custom'
					? 'preset-filled-primary-500'
					: 'preset-outlined-surface-500'}"
			>
				<input class="sr-only" type="radio" name="{fieldId}-batch" value="custom" bind:group={choice} />
				Other
			</label>
			{#if choice === 'custom'}
				<label class="flex items-center gap-1 text-sm">
					<span>Times</span>
					<input class="input w-20 px-2 py-0.5" type="number" min="0.25" step="0.25" bind:value={custom} />
				</label>
			{/if}
		</fieldset>

		<table class="w-full text-sm">
			<caption class="sr-only">Ingredients for a {batchName} batch, {yieldText}</caption>
			<thead>
				<tr class="text-left text-surface-600-400">
					<th scope="col" class="py-1 pr-3 font-medium">US</th>
					<th scope="col" class="py-1 pr-3 font-medium">Weight</th>
					<th scope="col" class="py-1 font-medium">Ingredient</th>
					{#if percents}<th scope="col" class="py-1 pl-3 font-medium">Baker's %</th>{/if}
				</tr>
			</thead>
			{#each groups as group (group.name)}
				<tbody>
					{#if group.name}
						<tr>
							<th scope="rowgroup" colspan={percents ? 4 : 3} class="pt-3 pb-1 text-left font-semibold">
								For the {group.name}
							</th>
						</tr>
					{/if}
					{#each group.rows as row (row.key)}
						<tr class="border-t border-surface-300-700">
							<td class="py-1 pr-3 font-mono whitespace-nowrap">{row.us}</td>
							<td class="py-1 pr-3 font-mono whitespace-nowrap">
								{#if row.grams === undefined}
									<span aria-label="no weight">–</span>
								{:else}
									{#if row.gramsApprox}<span aria-hidden="true">≈</span><span class="sr-only">about&nbsp;</span
										>{/if}{row.metric}
								{/if}
							</td>
							<td class="py-1">
								{row.item}{#if row.optional}<span class="text-surface-500"> (optional)</span>{/if}
								{#if row.note}<span class="block text-xs text-surface-500">{row.note}</span>{/if}
							</td>
							{#if percents}
								<td class="py-1 pl-3 font-mono">{percents[row.key] ?? ''}</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			{/each}
		</table>

		{#if anyApprox}
			<p class="mt-2 text-xs text-surface-500">
				≈ marks a weight worked out from a volume with the
				<a class="anchor" href="https://www.kingarthurbaking.com/learn/ingredient-weight-chart"
					>King Arthur ingredient weight chart</a
				>
				or USDA FoodData Central. A kitchen scale beats it.
			</p>
		{/if}

		{#if scaled.warnings.length}
			<ul class="mt-3 list-disc pl-5 text-sm" role="note" aria-label="Notes on scaling">
				{#each scaled.warnings as warning (warning.id)}
					<li>{warning.text}</li>
				{/each}
			</ul>
		{/if}

		<h4 class="mt-4 mb-1 text-base font-semibold">Method</h4>
		<ol class="list-decimal pl-5 text-sm">
			{#each recipe.steps as step, i (i)}
				<li class="mb-1">{step}</li>
			{/each}
		</ol>

		{#if recipe.source.kind === 'adapted' && recipe.source.url}
			<p class="mt-3 text-xs text-surface-600-400" data-recipe-source>
				{#if recipe.source.confirmed}
					Adapted from <a class="anchor" href={recipe.source.url}>{recipe.source.title}</a
					>{#if recipe.source.site}&nbsp;on {recipe.source.site}{/if}.
				{:else}
					Adapted from a recipe that circulates online. The original page is unknown. Closest published version:
					<a class="anchor" href={recipe.source.url}>{recipe.source.title}</a>{#if recipe.source.site}&nbsp;on {recipe
							.source.site}{/if}.
				{/if}
				{#each recipe.alsoSeen ?? [] as also (also.url)}
					Also seen as <a class="anchor" href={also.url}>{also.title}</a> on {also.site}.
				{/each}
			</p>
		{/if}

		<p class="sr-only" aria-live="polite">Showing a {batchName} batch, {yieldText}.</p>
	</section>
{/if}
