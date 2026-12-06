<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { categoryLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const s = $derived(data.species);
</script>

<svelte:head><title>{s.name} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/species')}>{m.back_to({ name: m.species_title() })}</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<div>
		<h1 class="text-2xl font-semibold">{s.name}</h1>
		<p class="muted">
			{categoryLabel(s.category)}{#if s.latinName}
				· <i>{s.latinName}</i>{/if}
		</p>
		{#if data.aliases}
			<p class="muted mt-1 text-sm">{m.field_aliases()}: {data.aliases.split('\n').join(', ')}</p>
		{/if}
	</div>
	<a class="btn-secondary" href={resolve('/species/[id]/edit', { id: String(s.id) })}>
		{m.action_edit()}
	</a>
</div>

{#if s.description}
	<p class="mt-4 whitespace-pre-wrap">{s.description}</p>
{/if}

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.species_varieties()}</h2>
		<a class="link text-sm" href="{resolve('/varieties/new')}?species={s.id}">{m.variety_new()}</a>
	</div>
	{#if data.varieties.length}
		<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
			{#each data.varieties as v (v.id)}
				<li>
					<a
						class="flex justify-between gap-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
						href={resolve('/varieties/[id]', { id: String(v.id) })}
					>
						<span class="font-medium">{v.name}</span>
						{#if v.ripening}<span class="muted text-sm">{v.ripening}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="muted mt-2 text-sm">{m.empty_list()}</p>
	{/if}
</section>

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.species_plants()}</h2>
		<a class="link text-sm" href="{resolve('/plants/new')}?species={s.id}">{m.plant_new()}</a>
	</div>
	{#if data.plants.length}
		<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
			{#each data.plants as p (p.id)}
				<li>
					<a
						class="flex justify-between gap-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
						href={resolve('/plants/[id]', { id: String(p.id) })}
					>
						<span>
							<span class="font-medium">{p.varietyName ?? m.variety_unknown()}</span>
							{#if p.label}<span class="muted"> · {p.label}</span>{/if}
							{#if p.quantity > 1}<span class="muted">
									· {m.quantity_pcs({ count: p.quantity })}
								</span>{/if}
						</span>
						<span class="muted text-sm">{p.locationName ?? ''}</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="muted mt-2 text-sm">{m.empty_list()}</p>
	{/if}
</section>

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.species_notes()}</h2>
		<a class="link text-sm" href="{resolve('/notes/new')}?species={s.id}">{m.note_new()}</a>
	</div>
	{#if data.notes.length}
		<ul class="mt-2 list-disc pl-5">
			{#each data.notes as n (n.id)}
				<li><a class="link" href={resolve('/notes/[id]', { id: String(n.id) })}>{n.title}</a></li>
			{/each}
		</ul>
	{:else}
		<p class="muted mt-2 text-sm">{m.empty_list()}</p>
	{/if}
</section>

<div class="mt-8 flex flex-col gap-4">
	<FromDoc sourceText={s.sourceText} docAnchor={s.docAnchor} />
	<DeleteButton name={s.name} error={form?.deleteError} />
</div>
