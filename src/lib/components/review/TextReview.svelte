<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import type { Proposal } from '#lib/import/types.ts';
	import { m } from '#lib/paraglide/messages.js';
	import CategoryChecks from './CategoryChecks.svelte';

	interface Props {
		proposal: Extract<Proposal, { kind: 'text' }>;
		values: Record<string, string>;
		errors: Record<string, string>;
	}
	let { proposal, values, errors }: Props = $props();
</script>

<Field label={m.field_title()} id="title" error={errors.title}>
	<input class="input" id="title" name="title" required value={values.title ?? proposal.title} />
</Field>
<Field label={m.field_body()} id="body">
	<textarea class="input font-mono text-sm" id="body" name="body" rows="6"
		>{values.body ?? proposal.body}</textarea
	>
</Field>
<Field
	label={m.field_species_list()}
	id="species"
	error={errors.species}
	hint={m.field_species_list_hint()}
>
	<input
		class="input"
		id="species"
		name="species"
		value={values.species ?? proposal.species.join(', ')}
	/>
</Field>
<CategoryChecks name="category" checked={proposal.categories} />
