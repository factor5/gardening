<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import type { Proposal } from '#lib/import/types.ts';
	import { activityLabel, activityTypeList } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import CategoryChecks from './CategoryChecks.svelte';
	import DateChoice from './DateChoice.svelte';

	interface Props {
		proposal: Extract<Proposal, { kind: 'activity' }>;
		values: Record<string, string>;
		errors: Record<string, string>;
	}
	let { proposal, values, errors }: Props = $props();

	const drafts = $derived(
		proposal.activities.length
			? proposal.activities
			: [{ type: 'other' as const, products: [], species: [], categories: [] }]
	);
	const v = (key: string, fallback: string) => values[key] ?? fallback;
</script>

<DateChoice dates={proposal.dates} dateText={proposal.dateText} {values} {errors} />
<input type="hidden" name="count" value={drafts.length} />
{#if errors.count}
	<p role="alert" class="text-sm text-red-600 dark:text-red-400">{m.review_none_included()}</p>
{/if}

{#each drafts as d, i (i)}
	<fieldset class="card flex flex-col gap-3 p-4">
		<legend class="px-1 text-sm font-medium">{m.review_activity_n({ n: i + 1 })}</legend>
		<label class="flex items-center gap-2 text-sm">
			<input type="checkbox" name="a{i}_include" checked />
			{m.review_include()}
		</label>
		<Field label={m.field_type()} id="a{i}_type">
			<select class="input" id="a{i}_type" name="a{i}_type" value={v(`a${i}_type`, d.type)}>
				{#each activityTypeList as t (t)}
					<option value={t}>{activityLabel(t)}</option>
				{/each}
			</select>
		</Field>
		<Field label={m.field_products()} id="a{i}_products" hint={m.field_products_hint()}>
			<input
				class="input"
				id="a{i}_products"
				name="a{i}_products"
				value={v(`a${i}_products`, d.products.join(', '))}
			/>
		</Field>
		<Field label={m.field_dose()} id="a{i}_dose">
			<input class="input" id="a{i}_dose" name="a{i}_dose" value={v(`a${i}_dose`, '')} />
		</Field>
		<Field
			label={m.field_species_list()}
			id="a{i}_species"
			error={errors[`a${i}_species`]}
			hint={m.field_species_list_hint()}
		>
			<input
				class="input"
				id="a{i}_species"
				name="a{i}_species"
				value={v(`a${i}_species`, d.species.join(', '))}
				aria-invalid={!!errors[`a${i}_species`]}
			/>
		</Field>
		<CategoryChecks name="a{i}_category" checked={d.categories} />
	</fieldset>
{/each}

<Field label={m.field_note()} id="note">
	<textarea class="input" id="note" name="note" rows="2">{v('note', proposal.note ?? '')}</textarea>
</Field>
