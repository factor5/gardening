<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>{m.notes_title()} · {m.app_name()}</title></svelte:head>

<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-semibold">{m.notes_title()}</h1>
	<a class="btn-primary" href={resolve('/notes/new')}>{m.action_add()}</a>
</div>

{#if data.allTags.length}
	<nav class="mt-4 flex flex-wrap gap-2 text-sm">
		<a
			class="rounded-full border px-3 py-1 {data.tag
				? 'border-stone-300 dark:border-stone-700'
				: 'border-green-700 bg-green-700 text-white'}"
			href={resolve('/notes')}
		>
			{m.filter_all()}
		</a>
		{#each data.allTags as t (t)}
			<a
				class="rounded-full border px-3 py-1 {data.tag === t
					? 'border-green-700 bg-green-700 text-white'
					: 'border-stone-300 dark:border-stone-700'}"
				href="{resolve('/notes')}?tag={encodeURIComponent(t)}"
			>
				{t}
			</a>
		{/each}
	</nav>
{/if}

{#if data.notes.length}
	<ul class="card mt-4 divide-y divide-stone-200 dark:divide-stone-800">
		{#each data.notes as n (n.id)}
			<li>
				<a
					href={resolve('/notes/[id]', { id: String(n.id) })}
					class="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
				>
					<span class="font-medium">{n.title}</span>
					<span class="muted text-sm">{n.tags.join(', ')}</span>
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="muted mt-6">{m.empty_list()}</p>
{/if}
