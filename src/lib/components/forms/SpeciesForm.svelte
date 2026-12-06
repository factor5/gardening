<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { categories, categoryLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		values: Record<string, string>;
		errors?: Record<string, string>;
		cancelHref: string;
	}
	let { values, errors = {}, cancelHref }: Props = $props();
</script>

<FormShell {cancelHref} hasErrors={Object.keys(errors).length > 0}>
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
	<Field label={m.field_category()} id="category" error={errors.category}>
		<select class="input" id="category" name="category" value={values.category || 'other'}>
			{#each categories as c (c)}
				<option value={c}>{categoryLabel(c)}</option>
			{/each}
		</select>
	</Field>
	<Field label={m.field_latin_name()} id="latinName" error={errors.latinName}>
		<input class="input" id="latinName" name="latinName" value={values.latinName ?? ''} />
	</Field>
	<Field
		label={m.field_aliases()}
		id="aliases"
		hint={m.field_aliases_hint()}
		error={errors.aliases}
	>
		<textarea class="input" id="aliases" name="aliases" rows="2">{values.aliases ?? ''}</textarea>
	</Field>
	<Field label={m.field_description()} id="description" error={errors.description}>
		<textarea class="input" id="description" name="description" rows="4"
			>{values.description ?? ''}</textarea
		>
	</Field>
</FormShell>
