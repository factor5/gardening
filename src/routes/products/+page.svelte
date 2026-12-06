<script lang="ts">
	import { resolve } from '$app/paths';
	import { kinds, kindLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const groups = $derived(
		kinds
			.map((k) => ({ kind: k, items: data.products.filter((p) => p.kind === k) }))
			.filter((g) => g.items.length)
	);
</script>

<svelte:head><title>{m.products_title()} · {m.app_name()}</title></svelte:head>

<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-semibold">{m.products_title()}</h1>
	<a class="btn-primary" href={resolve('/products/new')}>{m.action_add()}</a>
</div>

{#if groups.length === 0}
	<p class="muted mt-6">{m.empty_list()}</p>
{/if}

{#each groups as g (g.kind)}
	<section class="mt-6">
		<h2 class="muted text-sm font-semibold tracking-wide uppercase">{kindLabel(g.kind)}</h2>
		<ul class="card mt-2 divide-y divide-stone-200 dark:divide-stone-800">
			{#each g.items as p (p.id)}
				<li>
					<a
						href={resolve('/products/[id]', { id: String(p.id) })}
						class="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800/50"
					>
						<span class="font-medium">{p.name}</span>
						<span class="muted text-sm">{p.targets ?? ''}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}
