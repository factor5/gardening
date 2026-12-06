<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const rows = $derived([
		{ label: m.count_plants(), value: data.counts.plants, href: resolve('/plants') },
		{ label: m.count_species(), value: data.counts.species, href: resolve('/species') },
		{ label: m.count_varieties(), value: data.counts.varieties, href: resolve('/species') },
		{ label: m.count_locations(), value: data.counts.locations, href: resolve('/locations') },
		{ label: m.count_products(), value: data.counts.products, href: resolve('/products') },
		{ label: m.count_notes(), value: data.counts.notes, href: resolve('/notes') },
		{ label: m.count_activities(), value: data.counts.activities, href: null },
		{ label: m.count_review(), value: data.counts.review, href: resolve('/import') }
	]);
</script>

<h1 class="text-2xl font-semibold">{m.home_title()}</h1>
<p class="mt-1 text-stone-600 dark:text-stone-400">{m.home_intro()}</p>

<ul class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
	{#each rows as row (row.label)}
		<li>
			{#if row.href}
				<a href={row.href} class="card block p-4 hover:border-green-700">
					<div class="text-2xl font-semibold tabular-nums">{row.value}</div>
					<div class="muted text-sm">{row.label}</div>
				</a>
			{:else}
				<div class="card p-4">
					<div class="text-2xl font-semibold tabular-nums">{row.value}</div>
					<div class="muted text-sm">{row.label}</div>
				</div>
			{/if}
		</li>
	{/each}
</ul>

<p class="mt-8 text-xs text-stone-500">{m.signed_in_as({ email: data.userEmail })}</p>
