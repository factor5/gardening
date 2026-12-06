<script lang="ts">
	import { resolve } from '$app/paths';
	import { statusLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const total = $derived(data.plants.reduce((sum, p) => sum + p.quantity, 0));
</script>

<svelte:head><title>{m.plants_title()} · {m.app_name()}</title></svelte:head>

<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-semibold">{m.plants_title()}</h1>
	<a class="btn-primary" href={resolve('/plants/new')}>{m.action_add()}</a>
</div>

<form method="GET" class="mt-4 flex flex-wrap items-end gap-3 text-sm">
	<label class="flex flex-col gap-1">
		<span class="muted">{m.field_species()}</span>
		<select class="input py-1.5 text-sm" name="species" value={data.filters.species}>
			<option value="">{m.filter_all()}</option>
			{#each data.species as s (s.id)}
				<option value={String(s.id)}>{s.name}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1">
		<span class="muted">{m.field_location()}</span>
		<select class="input py-1.5 text-sm" name="location" value={data.filters.location}>
			<option value="">{m.filter_all()}</option>
			{#each data.locations as l (l.id)}
				<option value={String(l.id)}>{'  '.repeat(l.depth)}{l.name}</option>
			{/each}
		</select>
	</label>
	<label class="flex items-center gap-2 py-2">
		<input type="checkbox" name="all" value="1" checked={data.filters.all} class="rounded" />
		{m.plant_show_gone()}
	</label>
	<button class="btn-secondary py-1.5" type="submit">{m.filter_apply()}</button>
</form>

<p class="muted mt-4 text-sm">{m.total_count({ count: total })}</p>

{#if data.plants.length}
	<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
		{#each data.plants as p (p.id)}
			<li>
				<a
					href={resolve('/plants/[id]', { id: String(p.id) })}
					class="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
					class:opacity-60={p.status !== 'active'}
				>
					<span>
						<span class="font-medium">{p.speciesName}</span>
						{p.varietyName ?? ''}
						{#if p.label}<span class="muted"> · {p.label}</span>{/if}
						{#if p.quantity > 1}<span class="muted">
								· {m.quantity_pcs({ count: p.quantity })}
							</span>{/if}
						{#if p.status !== 'active'}<span class="muted"> · {statusLabel(p.status)}</span>{/if}
					</span>
					<span class="muted text-sm">
						{p.locationName ?? ''}{#if p.plantedText}{p.locationName
								? ' · '
								: ''}{p.plantedText}{/if}
					</span>
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="muted mt-6">{m.empty_list()}</p>
{/if}
