<script lang="ts">
	import { categories, categoryLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';

	let { name, checked }: { name: string; checked: string[] } = $props();
</script>

<fieldset>
	<legend class="mb-1 text-sm font-medium">{m.field_linked_categories()}</legend>
	<div class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
		{#each categories as c (c)}
			<label class="flex items-center gap-1.5">
				<input type="checkbox" {name} value={c} checked={checked.includes(c)} />
				{categoryLabel(c)}
			</label>
		{/each}
	</div>
</fieldset>
