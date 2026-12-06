<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { statuses, statusLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		values: Record<string, string>;
		errors?: Record<string, string>;
		species: { id: number; name: string }[];
		varieties: { id: number; name: string; speciesId: number }[];
		locations: { id: number; name: string; depth: number }[];
		cancelHref: string;
	}
	let { values, errors = {}, species, varieties, locations, cancelHref }: Props = $props();

	// svelte-ignore state_referenced_locally
	let speciesId = $state(values.speciesId ?? '');
	// svelte-ignore state_referenced_locally
	let status = $state(values.status || 'active');
	const speciesVarieties = $derived(varieties.filter((v) => String(v.speciesId) === speciesId));
</script>

<FormShell {cancelHref} hasErrors={Object.keys(errors).length > 0}>
	<div class="grid gap-4 sm:grid-cols-2">
		<Field label={m.field_species()} id="speciesId" error={errors.speciesId}>
			<select
				class="input"
				id="speciesId"
				name="speciesId"
				required
				bind:value={speciesId}
				aria-invalid={!!errors.speciesId}
			>
				<option value="">{m.none_option()}</option>
				{#each species as s (s.id)}
					<option value={String(s.id)}>{s.name}</option>
				{/each}
			</select>
		</Field>
		<Field label={m.field_variety()} id="varietyId" error={errors.varietyId}>
			<select
				class="input"
				id="varietyId"
				name="varietyId"
				value={values.varietyId ?? ''}
				aria-invalid={!!errors.varietyId}
			>
				<option value="">{m.variety_unknown()}</option>
				{#each speciesVarieties as v (v.id)}
					<option value={String(v.id)}>{v.name}</option>
				{/each}
			</select>
		</Field>
	</div>
	<div class="grid gap-4 sm:grid-cols-[1fr_8rem]">
		<Field label={m.field_label()} id="label" hint={m.field_label_hint()} error={errors.label}>
			<input class="input" id="label" name="label" value={values.label ?? ''} />
		</Field>
		<Field label={m.field_quantity()} id="quantity" error={errors.quantity}>
			<input
				class="input"
				id="quantity"
				name="quantity"
				inputmode="numeric"
				value={values.quantity || '1'}
				aria-invalid={!!errors.quantity}
			/>
		</Field>
	</div>
	<div class="grid gap-4 sm:grid-cols-2">
		<Field label={m.field_location()} id="locationId" error={errors.locationId}>
			<select class="input" id="locationId" name="locationId" value={values.locationId ?? ''}>
				<option value="">{m.none_option()}</option>
				{#each locations as l (l.id)}
					<option value={String(l.id)}>{'  '.repeat(l.depth)}{l.name}</option>
				{/each}
			</select>
		</Field>
		<Field
			label={m.field_planted()}
			id="plantedText"
			hint={m.field_planted_hint()}
			error={errors.plantedText}
		>
			<input class="input" id="plantedText" name="plantedText" value={values.plantedText ?? ''} />
		</Field>
	</div>

	<fieldset class="flex flex-col gap-4 border-t border-stone-200 pt-4 dark:border-stone-800">
		<legend class="muted pr-2 text-sm font-semibold">{m.plant_origin()}</legend>
		<div class="grid gap-4 sm:grid-cols-2">
			<Field label={m.field_source()} id="source" error={errors.source}>
				<input class="input" id="source" name="source" value={values.source ?? ''} />
			</Field>
			<Field label={m.field_rootstock()} id="rootstock" error={errors.rootstock}>
				<input class="input" id="rootstock" name="rootstock" value={values.rootstock ?? ''} />
			</Field>
		</div>
		<div class="grid grid-cols-[1fr_6rem] gap-4 sm:grid-cols-[1fr_6rem_1fr]">
			<Field label={m.field_price()} id="price" error={errors.price}>
				<input
					class="input"
					id="price"
					name="price"
					inputmode="decimal"
					value={values.price ?? ''}
					aria-invalid={!!errors.price}
				/>
			</Field>
			<Field label={m.field_currency()} id="currency" error={errors.currency}>
				<select class="input" id="currency" name="currency" value={values.currency || 'EUR'}>
					<option value="EUR">EUR</option>
					<option value="BGN">BGN</option>
				</select>
			</Field>
			<Field label={m.field_order_ref()} id="orderRef" error={errors.orderRef}>
				<input class="input" id="orderRef" name="orderRef" value={values.orderRef ?? ''} />
			</Field>
		</div>
		<Field label={m.field_link()} id="link" error={errors.link}>
			<input
				class="input"
				id="link"
				name="link"
				type="url"
				value={values.link ?? ''}
				aria-invalid={!!errors.link}
			/>
		</Field>
	</fieldset>

	<Field label={m.field_notes()} id="notes" error={errors.notes}>
		<textarea class="input" id="notes" name="notes" rows="3">{values.notes ?? ''}</textarea>
	</Field>

	<div class="grid gap-4 sm:grid-cols-3">
		<Field label={m.field_status()} id="status" error={errors.status}>
			<select class="input" id="status" name="status" bind:value={status}>
				{#each statuses as s (s)}
					<option value={s}>{statusLabel(s)}</option>
				{/each}
			</select>
		</Field>
		{#if status !== 'active'}
			<Field label={m.field_status_date()} id="statusDate" error={errors.statusDate}>
				<input class="input" id="statusDate" name="statusDate" value={values.statusDate ?? ''} />
			</Field>
			<Field label={m.field_status_reason()} id="statusReason" error={errors.statusReason}>
				<input
					class="input"
					id="statusReason"
					name="statusReason"
					value={values.statusReason ?? ''}
				/>
			</Field>
		{/if}
	</div>
</FormShell>
