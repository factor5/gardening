<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		values: Record<string, string>;
		errors?: Record<string, string>;
		species: { id: number; name: string }[];
		cancelHref: string;
	}
	let { values, errors = {}, species, cancelHref }: Props = $props();
</script>

<FormShell {cancelHref} hasErrors={Object.keys(errors).length > 0}>
	<Field label={m.field_species()} id="speciesId" error={errors.speciesId}>
		<select
			class="input"
			id="speciesId"
			name="speciesId"
			required
			value={values.speciesId ?? ''}
			aria-invalid={!!errors.speciesId}
		>
			<option value="">{m.none_option()}</option>
			{#each species as s (s.id)}
				<option value={String(s.id)}>{s.name}</option>
			{/each}
		</select>
	</Field>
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
	<Field
		label={m.field_ripening()}
		id="ripening"
		hint={m.field_ripening_hint()}
		error={errors.ripening}
	>
		<input class="input" id="ripening" name="ripening" value={values.ripening ?? ''} />
	</Field>
	<Field label={m.field_traits()} id="traits" hint={m.field_traits_hint()} error={errors.traits}>
		<textarea class="input" id="traits" name="traits" rows="6">{values.traits ?? ''}</textarea>
	</Field>
	<Field label={m.field_links()} id="links" hint={m.field_links_hint()} error={errors.links}>
		<textarea class="input" id="links" name="links" rows="2">{values.links ?? ''}</textarea>
	</Field>
	<Field
		label={m.field_aliases()}
		id="aliases"
		hint={m.field_aliases_hint()}
		error={errors.aliases}
	>
		<textarea class="input" id="aliases" name="aliases" rows="2">{values.aliases ?? ''}</textarea>
	</Field>
</FormShell>
