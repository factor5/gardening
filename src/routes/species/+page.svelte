<script lang="ts">
	import { resolve } from '$app/paths';
	import { categories, categoryLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const groups = $derived(
		categories
			.map((c) => ({ category: c, items: data.species.filter((s) => s.category === c) }))
			.filter((g) => g.items.length > 0)
	);
</script>

<svelte:head><title>{m.species_title()} · {m.app_name()}</title></svelte:head>

<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-semibold">{m.species_title()}</h1>
	<a class="btn-primary" href={resolve('/species/new')}>{m.action_add()}</a>
</div>

{#if groups.length === 0}
	<p class="muted mt-6">{m.empty_list()}</p>
{/if}

{#each groups as group (group.category)}
	<section class="mt-6">
		<h2 class="muted text-sm font-semibold tracking-wide uppercase">
			{categoryLabel(group.category)}
		</h2>
		<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
			{#each group.items as s (s.id)}
				<li>
					<a
						href={resolve('/species/[id]', { id: String(s.id) })}
						class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
					>
						<span class="font-medium">{s.name}</span>
						<span class="muted text-sm tabular-nums">
							{s.varieties}
							{m.count_varieties().toLowerCase()} · {s.plants}
							{m.count_plants().toLowerCase()}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}
