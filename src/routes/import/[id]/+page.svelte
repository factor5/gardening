<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ActivityReview from '#lib/components/review/ActivityReview.svelte';
	import MatchReview from '#lib/components/review/MatchReview.svelte';
	import PlantingReview from '#lib/components/review/PlantingReview.svelte';
	import TextReview from '#lib/components/review/TextReview.svelte';
	import { reasonLabel, reviewKindLabel, reviewStatusLabel } from '#lib/labels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const item = $derived(data.item);
	const p = $derived(data.proposal);
	const values = $derived((form && 'values' in form ? form.values : undefined) ?? {});
	const errors = $derived((form && 'errors' in form ? form.errors : undefined) ?? {});
	const conflict = $derived(form && 'message' in form && form.message === 'decided');
	const speciesNames = $derived(data.options.species.map((s) => s.name));
</script>

<svelte:head><title>{m.import_title()} · {m.app_name()}</title></svelte:head>

<div class="mb-4 flex items-center justify-between gap-3 text-sm">
	<a class="link" href={resolve('/import')}>← {m.review_back()}</a>
	{#if data.next}
		<a class="link" href={resolve('/import/[id]', { id: String(data.next) })}>
			{m.review_next()} →
		</a>
	{/if}
</div>

<h1 class="text-2xl font-semibold">{reviewKindLabel(item.kind)}</h1>
<p class="muted mt-1">{m.review_reason()}: {reasonLabel(item.reason)}</p>

<figure class="card mt-4 p-4">
	<figcaption class="muted mb-1 text-xs">{m.from_doc_original()}</figcaption>
	<blockquote class="whitespace-pre-wrap">{item.sourceText}</blockquote>
	{#if item.docAnchor}
		<!-- eslint-disable svelte/no-navigation-without-resolve -- external link to the Google Doc -->
		<a
			class="link mt-2 inline-block text-sm"
			href={item.docAnchor}
			target="_blank"
			rel="noopener noreferrer"
		>
			{m.from_doc_open()}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{/if}
</figure>

{#if conflict}
	<p
		role="alert"
		class="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200"
	>
		{m.review_already_decided()}
	</p>
{/if}

{#if item.status !== 'open'}
	<p class="mt-6 font-medium">{m.review_decided({ status: reviewStatusLabel(item.status) })}</p>
{:else}
	{#if !p}
		<p class="muted mt-6">{m.review_no_proposal()}</p>
	{:else}
		<form method="POST" action="?/accept" use:enhance class="mt-6 flex flex-col gap-4">
			{#if Object.keys(errors).length}
				<p
					role="alert"
					class="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
				>
					{m.error_form()}
				</p>
			{/if}
			{#if p.kind === 'activity'}
				<ActivityReview proposal={p} {values} {errors} />
			{:else if p.kind === 'planting'}
				<PlantingReview
					proposal={p}
					{values}
					{errors}
					species={speciesNames}
					locations={data.options.locations}
				/>
			{:else if p.kind === 'match'}
				<MatchReview
					proposal={p}
					{values}
					{errors}
					plants={data.options.plants}
					species={speciesNames}
					locations={data.options.locations}
				/>
			{:else}
				<TextReview proposal={p} {values} {errors} />
			{/if}
			<div class="flex gap-3 pt-2">
				<button type="submit" class="btn-primary">{m.action_accept()}</button>
			</div>
		</form>
	{/if}
	<form method="POST" action="?/reject" use:enhance class="mt-3">
		<button type="submit" class="btn-secondary">{m.action_reject()}</button>
	</form>
{/if}
