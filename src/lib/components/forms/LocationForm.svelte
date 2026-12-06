<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		values: Record<string, string>;
		errors?: Record<string, string>;
		parents: { id: number; name: string; depth: number }[];
		cancelHref: string;
	}
	let { values, errors = {}, parents, cancelHref }: Props = $props();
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
	<Field label={m.field_parent()} id="parentId" error={errors.parentId}>
		<select class="input" id="parentId" name="parentId" value={values.parentId ?? ''}>
			<option value="">{m.none_option()}</option>
			{#each parents as p (p.id)}
				<option value={String(p.id)}>{'  '.repeat(p.depth)}{p.name}</option>
			{/each}
		</select>
	</Field>
	<Field label={m.field_description()} id="description" error={errors.description}>
		<textarea class="input" id="description" name="description" rows="3"
			>{values.description ?? ''}</textarea
		>
	</Field>
	<Field label={m.field_sort_order()} id="sortOrder" error={errors.sortOrder}>
		<input
			class="input w-32"
			id="sortOrder"
			name="sortOrder"
			inputmode="numeric"
			value={values.sortOrder ?? '0'}
		/>
	</Field>
</FormShell>
