<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { kinds, kindLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		values: Record<string, string>;
		errors?: Record<string, string>;
		cancelHref: string;
	}
	let { values, errors = {}, cancelHref }: Props = $props();
</script>

<FormShell {cancelHref} hasErrors={Object.keys(errors).length > 0}>
	<div class="grid gap-4 sm:grid-cols-2">
		<Field label={m.field_name()} id="name" error={errors.name}>
			<input
				class="input"
				id="name"
				name="name"
				required
				value={values.name ?? ''}
				aria-invalid={!!errors.name}
			/>
		</Field>
		<Field label={m.field_kind()} id="kind" error={errors.kind}>
			<select class="input" id="kind" name="kind" value={values.kind || 'other'}>
				{#each kinds as k (k)}
					<option value={k}>{kindLabel(k)}</option>
				{/each}
			</select>
		</Field>
	</div>
	<div class="grid gap-4 sm:grid-cols-2">
		<Field
			label={m.field_active_ingredients()}
			id="activeIngredients"
			error={errors.activeIngredients}
		>
			<input
				class="input"
				id="activeIngredients"
				name="activeIngredients"
				value={values.activeIngredients ?? ''}
			/>
		</Field>
		<Field label={m.field_moa_group()} id="moaGroup" error={errors.moaGroup}>
			<input class="input" id="moaGroup" name="moaGroup" value={values.moaGroup ?? ''} />
		</Field>
	</div>
	<Field
		label={m.field_targets()}
		id="targets"
		hint={m.field_targets_hint()}
		error={errors.targets}
	>
		<input class="input" id="targets" name="targets" value={values.targets ?? ''} />
	</Field>
	<div class="grid gap-4 sm:grid-cols-[1fr_12rem]">
		<Field label={m.field_dose()} id="dose" error={errors.dose}>
			<input class="input" id="dose" name="dose" value={values.dose ?? ''} />
		</Field>
		<Field label={m.field_waiting_days()} id="waitingDays" error={errors.waitingDays}>
			<input
				class="input"
				id="waitingDays"
				name="waitingDays"
				inputmode="numeric"
				value={values.waitingDays ?? ''}
				aria-invalid={!!errors.waitingDays}
			/>
		</Field>
	</div>
	<div class="grid gap-4 sm:grid-cols-[1fr_12rem]">
		<Field label={m.field_details_url()} id="detailsUrl" error={errors.detailsUrl}>
			<input
				class="input"
				id="detailsUrl"
				name="detailsUrl"
				type="url"
				value={values.detailsUrl ?? ''}
				aria-invalid={!!errors.detailsUrl}
			/>
		</Field>
		<Field
			label={m.field_details_checked_on()}
			id="detailsCheckedOn"
			error={errors.detailsCheckedOn}
		>
			<input
				class="input"
				id="detailsCheckedOn"
				name="detailsCheckedOn"
				type="date"
				value={values.detailsCheckedOn ?? ''}
			/>
		</Field>
	</div>
	<Field
		label={m.field_aliases()}
		id="aliases"
		hint={m.field_aliases_hint()}
		error={errors.aliases}
	>
		<textarea class="input" id="aliases" name="aliases" rows="2">{values.aliases ?? ''}</textarea>
	</Field>
	<Field label={m.field_notes()} id="notes" error={errors.notes}>
		<textarea class="input" id="notes" name="notes" rows="3">{values.notes ?? ''}</textarea>
	</Field>
</FormShell>
