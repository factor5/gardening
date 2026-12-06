<script lang="ts">
	import type { Snippet } from 'svelte';
	import { enhance } from '$app/forms';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		cancelHref: string;
		hasErrors?: boolean;
		children: Snippet;
	}
	let { cancelHref, hasErrors = false, children }: Props = $props();
</script>

<form method="POST" use:enhance class="flex flex-col gap-4">
	{#if hasErrors}
		<p
			role="alert"
			class="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
		>
			{m.error_form()}
		</p>
	{/if}
	{@render children()}
	<div class="flex gap-3 pt-2">
		<button type="submit" class="btn-primary">{m.action_save()}</button>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass a resolved path -->
		<a href={cancelHref} class="btn-secondary">{m.action_cancel()}</a>
	</div>
</form>
