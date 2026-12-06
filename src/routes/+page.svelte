<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const rows = $derived([
		{ label: m.count_plants(), value: data.counts.plants },
		{ label: m.count_species(), value: data.counts.species },
		{ label: m.count_varieties(), value: data.counts.varieties },
		{ label: m.count_locations(), value: data.counts.locations },
		{ label: m.count_products(), value: data.counts.products },
		{ label: m.count_notes(), value: data.counts.notes },
		{ label: m.count_activities(), value: data.counts.activities },
		{ label: m.count_review(), value: data.counts.review }
	]);
</script>

<h1 class="text-2xl font-semibold">{m.home_title()}</h1>
<p class="mt-1 text-stone-600 dark:text-stone-400">{m.home_intro()}</p>

<ul class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
	{#each rows as row (row.label)}
		<li
			class="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
		>
			<div class="text-2xl font-semibold tabular-nums">{row.value}</div>
			<div class="text-sm text-stone-600 dark:text-stone-400">{row.label}</div>
		</li>
	{/each}
</ul>

<p class="mt-8 text-xs text-stone-500">{m.signed_in_as({ email: data.userEmail })}</p>
