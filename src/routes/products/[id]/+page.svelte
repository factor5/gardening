<script lang="ts">
	import { resolve } from '$app/paths';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import FromDoc from '#lib/components/FromDoc.svelte';
	import { kindLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const p = $derived(data.product);
</script>

<svelte:head><title>{p.name} · {m.app_name()}</title></svelte:head>

<a class="link text-sm" href={resolve('/products')}>{m.back_to({ name: m.products_title() })}</a>

<div class="mt-2 flex flex-wrap items-start justify-between gap-4">
	<div>
		<h1 class="text-2xl font-semibold">{p.name}</h1>
		<p class="muted">{kindLabel(p.kind)}</p>
		{#if data.aliases}
			<p class="muted mt-1 text-sm">{m.field_aliases()}: {data.aliases.split('\n').join(', ')}</p>
		{/if}
	</div>
	<a class="btn-secondary" href={resolve('/products/[id]/edit', { id: String(p.id) })}>
		{m.action_edit()}
	</a>
</div>

<dl class="card mt-6 grid gap-x-6 gap-y-3 p-4 sm:grid-cols-[max-content_1fr]">
	{#if p.activeIngredients}
		<dt class="muted text-sm">{m.field_active_ingredients()}</dt>
		<dd>{p.activeIngredients}</dd>
	{/if}
	{#if p.moaGroup}
		<dt class="muted text-sm">{m.field_moa_group()}</dt>
		<dd>{p.moaGroup}</dd>
	{/if}
	{#if p.targets}
		<dt class="muted text-sm">{m.field_targets()}</dt>
		<dd>{p.targets}</dd>
	{/if}
	{#if p.dose}
		<dt class="muted text-sm">{m.field_dose()}</dt>
		<dd>{p.dose}</dd>
	{/if}
	{#if p.waitingDays !== null}
		<dt class="muted text-sm">{m.field_waiting_days()}</dt>
		<dd>{p.waitingDays}</dd>
	{/if}
	<dt class="muted text-sm">{m.product_register()}</dt>
	<dd>
		{#if p.detailsUrl}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a class="link break-all" href={p.detailsUrl} target="_blank" rel="noopener noreferrer">
				{p.detailsUrl}
			</a>
			{#if p.detailsCheckedOn}<span class="muted text-sm">
					· {m.product_checked({ date: p.detailsCheckedOn })}
				</span>{/if}
		{:else}
			<span class="muted">{m.product_unchecked()}</span>
		{/if}
	</dd>
	{#if data.uses}
		<dt class="muted text-sm">{m.count_activities()}</dt>
		<dd>{data.uses}</dd>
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
	<DeleteButton name={p.name} error={form?.deleteError} />
</div>
