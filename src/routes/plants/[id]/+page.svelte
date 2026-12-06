<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { statusLabel } from '#lib/labels.ts';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const p = $derived(data.plant);
	const title = $derived(
		[data.species.name, data.variety?.name ?? m.variety_unknown()].join(' ') +
			(p.label ? ` · ${p.label}` : '')
	);
	const price = $derived(
		p.price === null
			? null
			: new Intl.NumberFormat(getLocale(), {
					style: 'currency',
					currency: p.currency ?? 'EUR'
				}).format(p.price)
	);
</script>

<svelte:head><title>{title} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/plants')}>{m.back_to({ name: m.plants_title() })}</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<div>
		<h1 class="text-2xl font-semibold">
			<a class="hover:underline" href={resolve('/species/[id]', { id: String(data.species.id) })}>
				{data.species.name}
			</a>
			{#if data.variety}
				<a
					class="hover:underline"
					href={resolve('/varieties/[id]', { id: String(data.variety.id) })}
				>
					{data.variety.name}
				</a>
			{:else}
				<span class="muted font-normal">{m.variety_unknown()}</span>
			{/if}
		</h1>
		<p class="muted">
			{[p.label, statusLabel(p.status) + (p.statusDate ? ` (${p.statusDate})` : '')]
				.filter(Boolean)
				.join(' · ')}
		</p>
	</div>
	<a class="btn-secondary" href={resolve('/plants/[id]/edit', { id: String(p.id) })}>
		{m.action_edit()}
	</a>
</div>

<dl class="card mt-6 grid gap-x-6 gap-y-3 p-4 sm:grid-cols-[max-content_1fr]">
	{#if p.quantity > 1}
		<dt class="muted text-sm">{m.field_quantity()}</dt>
		<dd>{p.quantity}</dd>
	{/if}
	{#if data.locationPath}
		<dt class="muted text-sm">{m.field_location()}</dt>
		<dd>
			<a class="link" href={resolve('/locations/[id]', { id: String(p.locationId) })}>
				{data.locationPath}
			</a>
		</dd>
	{/if}
	{#if p.plantedText}
		<dt class="muted text-sm">{m.field_planted()}</dt>
		<dd>{p.plantedText}</dd>
	{/if}
	{#if data.variety?.ripening}
		<dt class="muted text-sm">{m.field_ripening()}</dt>
		<dd>{data.variety.ripening}</dd>
	{/if}
	{#if p.rootstock}
		<dt class="muted text-sm">{m.field_rootstock()}</dt>
		<dd>{p.rootstock}</dd>
	{/if}
	{#if p.source}
		<dt class="muted text-sm">{m.field_source()}</dt>
		<dd>{p.source}</dd>
	{/if}
	{#if price}
		<dt class="muted text-sm">{m.field_price()}</dt>
		<dd class="tabular-nums">{price}</dd>
	{/if}
	{#if p.orderRef}
		<dt class="muted text-sm">{m.field_order_ref()}</dt>
		<dd>{p.orderRef}</dd>
	{/if}
	{#if p.link}
		<dt class="muted text-sm">{m.field_link()}</dt>
		<dd>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a class="link break-all" href={p.link} target="_blank" rel="noopener noreferrer">{p.link}</a>
		</dd>
	{/if}
	{#if p.statusReason}
		<dt class="muted text-sm">{m.field_status_reason()}</dt>
		<dd>{p.statusReason}</dd>
	{/if}
</dl>

{#if p.notes}
	<p class="mt-4 whitespace-pre-wrap">{p.notes}</p>
{/if}

{#if data.notes.length}
	<section class="mt-8">
		<h2 class="text-lg font-semibold">{m.species_notes()}</h2>
		<ul class="mt-2 list-disc pl-5">
			{#each data.notes as n (n.id)}
				<li><a class="link" href={resolve('/notes/[id]', { id: String(n.id) })}>{n.title}</a></li>
			{/each}
		</ul>
	</section>
{/if}

<div class="mt-8 flex flex-col gap-4">
	<FromDoc sourceText={p.sourceText} docAnchor={p.docAnchor} />
	<DeleteButton name={title} />
</div>
