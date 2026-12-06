<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const v = $derived(data.variety);
</script>

<svelte:head><title>{data.species.name} {v.name} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/species/[id]', { id: String(data.species.id) })}>
	{m.back_to({ name: data.species.name })}
</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<div>
		<h1 class="text-2xl font-semibold">{v.name}</h1>
		<p class="muted">{data.species.name}</p>
		{#if data.aliases}
			<p class="muted mt-1 text-sm">{m.field_aliases()}: {data.aliases.split('\n').join(', ')}</p>
		{/if}
	</div>
	<a class="btn-secondary" href={resolve('/varieties/[id]/edit', { id: String(v.id) })}>
		{m.action_edit()}
	</a>
</div>

<dl class="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
	{#if v.ripening}
		<dt class="muted text-sm">{m.field_ripening()}</dt>
		<dd>{v.ripening}</dd>
	{/if}
	{#if data.links.length}
		<dt class="muted text-sm">{m.field_links()}</dt>
		<dd class="flex flex-col">
			{#each data.links as link (link)}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a class="link break-all" href={link} target="_blank" rel="noopener noreferrer">{link}</a>
			{/each}
		</dd>
	{/if}
</dl>

{#if data.traitsHtml}
	<section class="prose mt-6 max-w-none prose-stone dark:prose-invert">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by markdown-it with raw HTML disabled -->
		{@html data.traitsHtml}
	</section>
{/if}

<section class="mt-8">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">{m.species_plants()}</h2>
		<a
			class="link text-sm"
			href="{resolve('/plants/new')}?species={data.species.id}&variety={v.id}"
		>
			{m.plant_new()}
		</a>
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
							{p.label ?? v.name}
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
		<a class="link text-sm" href="{resolve('/notes/new')}?variety={v.id}">{m.note_new()}</a>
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
	<FromDoc sourceText={v.sourceText} docAnchor={v.docAnchor} />
	<DeleteButton name={v.name} error={form?.deleteError} />
</div>
