<script lang="ts">
	import { enhance } from '$app/forms';
	import { m } from '#lib/paraglide/messages.js';

	let { name, error }: { name: string; error?: string } = $props();
</script>

<form
	method="POST"
	action="?/delete"
	use:enhance={({ cancel }) => {
		if (!confirm(m.confirm_delete({ name }))) cancel();
	}}
>
	<button type="submit" class="btn-danger">{m.action_delete()}</button>
	{#if error}
		<p role="alert" class="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
	{/if}
</form>
