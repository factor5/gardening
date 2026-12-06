<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { categoryLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const n = $derived(data.note);
	const hasLinks = $derived(
		data.about.categories.length +
			data.about.species.length +
			data.about.varieties.length +
			data.about.products.length >
			0
	);
</script>

<svelte:head><title>{n.title} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/notes')}>{m.back_to({ name: m.notes_title() })}</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<h1 class="text-2xl font-semibold">{n.title}</h1>
	<a class="btn-secondary" href={resolve('/notes/[id]/edit', { id: String(n.id) })}>
		{m.action_edit()}
	</a>
</div>

{#if hasLinks}
	<p class="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm">
		<span class="muted">{m.note_about()}:</span>
		{#each data.about.categories as c (c)}<span>{categoryLabel(c)}</span>{/each}
		{#each data.about.species as s (s.id)}<a
				class="link"
				href={resolve('/species/[id]', { id: String(s.id) })}
			>
				{s.name}
			</a>{/each}
		{#each data.about.varieties as v (v.id)}<a
				class="link"
				href={resolve('/varieties/[id]', { id: String(v.id) })}
			>
				{v.speciesName}
				{v.name}
			</a>{/each}
		{#each data.about.products as p (p.id)}<a
				class="link"
				href={resolve('/products/[id]', { id: String(p.id) })}
			>
				{p.name}
			</a>{/each}
	</p>
{/if}

<article class="prose mt-6 max-w-none prose-stone dark:prose-invert">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by markdown-it with raw HTML disabled -->
	{@html data.html}
</article>

<p class="muted mt-6 text-sm">
	{[
		n.tags ? `${m.field_tags()}: ${n.tags}` : null,
		n.source ? `${m.field_source()}: ${n.source}` : null,
		m.note_updated({ date: n.updatedAt.slice(0, 10) })
	]
		.filter(Boolean)
		.join(' · ')}
</p>

<div class="mt-8 flex flex-col gap-4">
	<FromDoc sourceText={null} docAnchor={n.docAnchor} />
	<DeleteButton name={n.title} />
</div>
