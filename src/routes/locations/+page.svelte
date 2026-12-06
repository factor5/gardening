<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>{m.locations_title()} · {m.app_name()}</title></svelte:head>

<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-semibold">{m.locations_title()}</h1>
	<a class="btn-primary" href={resolve('/locations/new')}>{m.action_add()}</a>
</div>

{#if data.locations.length}
	<ul class="card mt-6 divide-y divide-stone-200 dark:divide-stone-800">
		{#each data.locations as l (l.id)}
			<li>
				<a
					href={resolve('/locations/[id]', { id: String(l.id) })}
					class="flex items-center justify-between gap-3 py-3 pr-4 hover:bg-stone-50 dark:hover:bg-stone-800/50"
					style="padding-left: {1 + l.depth * 1.25}rem"
				>
					<span class:font-medium={l.depth === 0}>{l.name}</span>
					<span class="muted text-sm tabular-nums">
						{l.plants}
						{m.count_plants().toLowerCase()}
					</span>
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="muted mt-6">{m.empty_list()}</p>
{/if}
