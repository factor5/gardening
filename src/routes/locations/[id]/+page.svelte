<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const l = $derived(data.location);
</script>

<svelte:head><title>{l.name} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/locations')}>{m.back_to({ name: m.locations_title() })}</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<div>
		{#if data.path}<p class="muted text-sm">{data.path}</p>{/if}
		<h1 class="text-2xl font-semibold">{l.name}</h1>
	</div>
	<a class="btn-secondary" href={resolve('/locations/[id]/edit', { id: String(l.id) })}>
		{m.action_edit()}
	</a>
</div>

{#if l.description}
	<p class="mt-4 whitespace-pre-wrap">{l.description}</p>
{/if}

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.location_children()}</h2>
		<a class="link text-sm" href="{resolve('/locations/new')}?parent={l.id}">{m.location_new()}</a>
	</div>
	{#if data.children.length}
		<ul class="mt-2 list-disc pl-5">
			{#each data.children as c (c.id)}
				<li>
					<a class="link" href={resolve('/locations/[id]', { id: String(c.id) })}>{c.name}</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="muted mt-2 text-sm">{m.empty_list()}</p>
	{/if}
</section>

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.location_plants()}</h2>
		<a class="link text-sm" href="{resolve('/plants/new')}?location={l.id}">{m.plant_new()}</a>
	</div>
	{#if data.plants.length}
		<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
			{#each data.plants as p (p.id)}
				<li>
					<a
						class="block px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
						href={resolve('/plants/[id]', { id: String(p.id) })}
					>
						<span class="font-medium">{p.speciesName}</span>
						<span>{p.varietyName ?? ''}</span>
						{#if p.label}<span class="muted"> · {p.label}</span>{/if}
						{#if p.quantity > 1}<span class="muted">
								· {m.quantity_pcs({ count: p.quantity })}
							</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="muted mt-2 text-sm">{m.empty_list()}</p>
	{/if}
</section>

<div class="mt-8 flex flex-col gap-4">
	<FromDoc sourceText={l.sourceText} docAnchor={l.docAnchor} />
	<DeleteButton name={l.name} error={form?.deleteError} />
</div>
