<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		label: string;
		id: string;
		error?: string;
		hint?: string;
		children: Snippet;
	}
	let { label, id, error, hint, children }: Props = $props();

	const messages: Record<string, () => string> = {
		required: m.error_required,
		number: m.error_number,
		integer: m.error_integer,
		too_long: m.error_too_long,
		invalid: m.error_invalid,
		duplicate: m.error_duplicate
	};
</script>

<div class="flex flex-col gap-1">
	<label for={id} class="text-sm font-medium">{label}</label>
	{@render children()}
	{#if error}
		<p id="{id}-error" class="text-sm text-red-600 dark:text-red-400">
			{(messages[error] ?? m.error_invalid)()}
		</p>
	{:else if hint}
		<p id="{id}-hint" class="text-xs text-stone-500">{hint}</p>
	{/if}
</div>
