<script lang="ts">
	import { resolve } from '$app/paths';
	import { reasonLabel, reviewKindLabel, reviewKindOrder, reviewStatusLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const items = $derived(data.decided ? data.done : data.open);
	const groups = $derived(
		[...reviewKindOrder, ...new Set(items.map((i) => i.kind))]
			.filter((k, i, all) => all.indexOf(k) === i)
			.map((kind) => ({ kind, items: items.filter((i) => i.kind === kind) }))
			.filter((g) => g.items.length)
	);
	const firstLine = (text: string) => text.split('\n')[0];
</script>

<svelte:head><title>{m.import_title()} · {m.app_name()}</title></svelte:head>

<h1 class="text-2xl font-semibold">{m.import_title()}</h1>
<p class="muted mt-1">{m.import_intro()}</p>

<nav class="mt-4 flex gap-2 text-sm" aria-label={m.import_title()}>
	<a
		href={resolve('/import')}
		aria-current={!data.decided ? 'page' : undefined}
		class="rounded-md px-3 py-1.5 hover:bg-stone-100 aria-[current=page]:bg-green-700 aria-[current=page]:text-white dark:hover:bg-stone-800"
	>
		{m.import_open({ count: data.open.length })}
	</a>
	<a
		href="{resolve('/import')}?show=decided"
		aria-current={data.decided ? 'page' : undefined}
		class="rounded-md px-3 py-1.5 hover:bg-stone-100 aria-[current=page]:bg-green-700 aria-[current=page]:text-white dark:hover:bg-stone-800"
	>
		{m.import_decided({ count: data.done.length })}
	</a>
</nav>

{#if !items.length}
	<p class="muted mt-6">{data.decided ? m.import_none_decided() : m.import_empty()}</p>
{/if}

{#each groups as g (g.kind)}
	<section class="mt-6">
		<h2 class="mb-2 text-lg font-medium">{reviewKindLabel(g.kind)} ({g.items.length})</h2>
		<ul class="flex flex-col gap-2">
			{#each g.items as item (item.id)}
				<li>
					<a
						href={resolve('/import/[id]', { id: String(item.id) })}
						class="card block p-3 hover:border-green-700"
					>
						<div class="truncate">{firstLine(item.sourceText)}</div>
						<div class="muted text-sm">
							{reasonLabel(item.reason)}{#if data.decided}
								· {reviewStatusLabel(item.status)}{/if}
						</div>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<p class="mt-8 text-xs text-stone-500">{m.import_how()}</p>
