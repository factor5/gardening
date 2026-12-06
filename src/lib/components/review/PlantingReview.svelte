<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import type { Proposal } from '#lib/import/types.ts';
	import { m } from '#lib/paraglide/messages.js';
	import DateChoice from './DateChoice.svelte';

	interface Props {
		proposal: Extract<Proposal, { kind: 'planting' }>;
		values: Record<string, string>;
		errors: Record<string, string>;
		species: string[];
		locations: string[];
	}
	let { proposal, values, errors, species, locations }: Props = $props();

	const rows = $derived(proposal.plants.length ? proposal.plants : [{ species: '', quantity: 1 }]);
	const v = (key: string, fallback: string | number | undefined) =>
		values[key] ?? (fallback === undefined ? '' : String(fallback));
</script>

<DateChoice dates={proposal.dates} dateText={proposal.dateText} {values} {errors} />
<input type="hidden" name="count" value={rows.length} />
{#if errors.count}
	<p role="alert" class="text-sm text-red-600 dark:text-red-400">{m.review_none_included()}</p>
{/if}

<datalist id="species-names">
	{#each species as s (s)}<option value={s}></option>{/each}
</datalist>
<datalist id="location-names">
	{#each locations as l (l)}<option value={l}></option>{/each}
</datalist>

{#each rows as p, i (i)}
	<fieldset class="card grid gap-3 p-4 sm:grid-cols-2">
		<legend class="px-1 text-sm font-medium">{m.review_plant_n({ n: i + 1 })}</legend>
		<label class="flex items-center gap-2 text-sm sm:col-span-2">
			<input type="checkbox" name="p{i}_include" checked />
			{m.review_include()}
		</label>
		<Field label={m.field_species()} id="p{i}_species" error={errors[`p${i}_species`]}>
			<input
				class="input"
				id="p{i}_species"
				name="p{i}_species"
				list="species-names"
				value={v(`p${i}_species`, p.species)}
				aria-invalid={!!errors[`p${i}_species`]}
			/>
		</Field>
		<Field label={m.field_variety()} id="p{i}_variety">
			<input
				class="input"
				id="p{i}_variety"
				name="p{i}_variety"
				value={v(`p${i}_variety`, p.variety)}
			/>
		</Field>
		<Field label={m.field_quantity()} id="p{i}_quantity" error={errors[`p${i}_quantity`]}>
			<input
				class="input"
				id="p{i}_quantity"
				name="p{i}_quantity"
				type="number"
				min="1"
				value={v(`p${i}_quantity`, p.quantity)}
			/>
		</Field>
		<Field label={m.field_location()} id="p{i}_location">
			<input
				class="input"
				id="p{i}_location"
				name="p{i}_location"
				list="location-names"
				value={v(`p${i}_location`, p.location)}
			/>
		</Field>
		<Field label={m.field_label()} id="p{i}_label">
			<input class="input" id="p{i}_label" name="p{i}_label" value={v(`p${i}_label`, p.label)} />
		</Field>
	</fieldset>
{/each}

<Field label={m.field_note()} id="note">
	<textarea class="input" id="note" name="note" rows="2">{v('note', proposal.note)}</textarea>
</Field>
