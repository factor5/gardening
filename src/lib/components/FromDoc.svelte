<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	/** Shows where an imported record came from (Q5): original text and a link back to the doc. */
	let { sourceText, docAnchor }: { sourceText: string | null; docAnchor: string | null } = $props();
</script>

{#if sourceText || docAnchor}
	<details class="rounded-md border border-stone-200 p-3 text-sm dark:border-stone-800">
		<summary class="cursor-pointer text-stone-600 dark:text-stone-400">{m.from_doc()}</summary>
		{#if sourceText}
			<p class="mt-2 text-xs text-stone-500">{m.from_doc_original()}</p>
			<blockquote
				class="mt-1 border-l-2 border-stone-300 pl-3 whitespace-pre-wrap dark:border-stone-700"
			>
				{sourceText}
			</blockquote>
		{/if}
		{#if docAnchor}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link to the Google Doc -->
			<a class="link mt-2 inline-block" href={docAnchor} target="_blank" rel="noopener noreferrer">
				{m.from_doc_open()}
			</a>
		{/if}
	</details>
{/if}
