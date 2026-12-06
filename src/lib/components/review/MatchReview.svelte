<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import type { Proposal } from '#lib/import/types.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface PlantOption {
		id: number;
		sourceKey: string | null;
		species: string;
		variety: string | null;
		label: string | null;
		plantedText: string | null;
		quantity: number;
	}
	interface Props {
		proposal: Extract<Proposal, { kind: 'match' }>;
		values: Record<string, string>;
		errors: Record<string, string>;
		plants: PlantOption[];
		species: string[];
		locations: string[];
	}
	let { proposal, values, errors, plants, species, locations }: Props = $props();

	const suggested = $derived(
		proposal.candidates
			.map((key) => plants.find((p) => p.sourceKey === key))
			.filter((p): p is PlantOption => !!p)
	);
	const others = $derived(
		plants
			.filter((p) => !suggested.includes(p))
			.sort(
				(a, b) => Number(b.species === proposal.species) - Number(a.species === proposal.species)
			)
	);
	// svelte-ignore state_referenced_locally
	let choice = $state(values.plant ?? (suggested[0] ? String(suggested[0].id) : 'new'));
	const describe = (p: PlantOption) =>
		[p.species, p.variety, p.label].filter(Boolean).join(' · ') +
		(p.plantedText ? ` (${p.plantedText})` : '') +
		(p.quantity > 1 ? ` × ${p.quantity}` : '');
	const quantity = $derived(proposal.title.match(/×\s*(\d+)\s*$/)?.[1] ?? '1');
	const f = $derived(proposal.fields);
</script>

{#if f.source || f.price !== undefined || f.orderRef || f.link}
	<div class="card p-4 text-sm">
		<h2 class="mb-2 font-medium">{m.review_match_details()}</h2>
		<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
			{#if f.source}<dt class="muted">{m.field_source()}</dt>
				<dd>{f.source}</dd>{/if}
			{#if f.price !== undefined}<dt class="muted">{m.field_price()}</dt>
				<dd>{f.price} {f.currency ?? ''}</dd>{/if}
			{#if f.orderRef}<dt class="muted">{m.field_order_ref()}</dt>
				<dd>{f.orderRef}</dd>{/if}
			{#if f.link}
				<dt class="muted">{m.field_link()}</dt>
				<dd class="truncate">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external nursery page -->
					<a class="link" href={f.link} target="_blank" rel="noopener noreferrer">{f.link}</a>
				</dd>
			{/if}
		</dl>
		<p class="muted mt-2 text-xs">{m.review_match_fill_hint()}</p>
	</div>
{/if}

<Field label={m.review_match_plant()} id="plant" error={errors.plant}>
	<select class="input" id="plant" name="plant" bind:value={choice}>
		{#if suggested.length}
			<optgroup label={m.review_match_suggested()}>
				{#each suggested as p (p.id)}<option value={String(p.id)}>{describe(p)}</option>{/each}
			</optgroup>
		{/if}
		<option value="new">{m.review_match_new()}</option>
		{#if others.length}
			<optgroup label={m.review_match_others()}>
				{#each others as p (p.id)}<option value={String(p.id)}>{describe(p)}</option>{/each}
			</optgroup>
		{/if}
	</select>
</Field>

<datalist id="species-names">
	{#each species as s (s)}<option value={s}></option>{/each}
</datalist>
<datalist id="location-names">
	{#each locations as l (l)}<option value={l}></option>{/each}
</datalist>

{#if choice === 'new'}
	<div class="grid gap-3 sm:grid-cols-3">
		<Field label={m.field_species()} id="species" error={errors.species}>
			<input
				class="input"
				id="species"
				name="species"
				list="species-names"
				required
				value={values.species ?? proposal.species ?? ''}
			/>
		</Field>
		<Field label={m.field_variety()} id="variety">
			<input
				class="input"
				id="variety"
				name="variety"
				value={values.variety ?? proposal.variety ?? ''}
			/>
		</Field>
		<Field label={m.field_quantity()} id="quantity">
			<input
				class="input"
				id="quantity"
				name="quantity"
				type="number"
				min="1"
				value={values.quantity ?? quantity}
			/>
		</Field>
	</div>
{/if}

<Field label={m.field_location()} id="location">
	<input
		class="input"
		id="location"
		name="location"
		list="location-names"
		value={values.location ?? f.location ?? ''}
	/>
</Field>
