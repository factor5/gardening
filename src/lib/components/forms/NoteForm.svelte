<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import FormShell from '#lib/components/FormShell.svelte';
	import { categories, categoryLabel } from '#lib/labels.ts';
	import { renderMarkdown } from '#lib/markdown.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface Links {
		category: string[];
		species: number[];
		variety: number[];
		product: number[];
	}
	interface Props {
		values: Record<string, string>;
		links: Links;
		errors?: Record<string, string>;
		options: {
			species: { id: number; name: string }[];
			varieties: { id: number; name: string; speciesName: string }[];
			products: { id: number; name: string }[];
		};
		cancelHref: string;
	}
	let { values, links, errors = {}, options, cancelHref }: Props = $props();

	// svelte-ignore state_referenced_locally
	let body = $state(values.body ?? '');
	let preview = $state(false);
	const previewHtml = $derived(preview ? renderMarkdown(body) : '');
</script>

<FormShell {cancelHref} hasErrors={Object.keys(errors).length > 0}>
	<Field label={m.field_title()} id="title" error={errors.title}>
		<input
			class="input"
			id="title"
			name="title"
			required
			value={values.title ?? ''}
			aria-invalid={!!errors.title}
		/>
	</Field>
	<div class="flex flex-col gap-1">
		<div class="flex items-center justify-between">
			<label for="body" class="text-sm font-medium">{m.field_body()}</label>
			<button type="button" class="link text-sm" onclick={() => (preview = !preview)}>
				{preview ? m.action_edit() : m.note_preview()}
			</button>
		</div>
		<textarea
			class="input font-mono text-sm"
			id="body"
			name="body"
			rows="14"
			bind:value={body}
			hidden={preview}></textarea>
		{#if preview}
			<div class="card prose max-w-none p-4 prose-stone dark:prose-invert">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by markdown-it with raw HTML disabled -->
				{@html previewHtml}
			</div>
		{/if}
	</div>

	<fieldset class="flex flex-col gap-3">
		<legend class="mb-1 text-sm font-medium">{m.field_linked()}</legend>
		{#snippet group(
			title: string,
			open: boolean,
			items: { value: string; label: string; checked: boolean; name: string }[]
		)}
			<details class="card px-3 py-2" {open}>
				<summary class="cursor-pointer text-sm">
					{title}
					{#if items.some((i) => i.checked)}
						<span class="muted">({items.filter((i) => i.checked).length})</span>
					{/if}
				</summary>
				<div class="mt-2 grid gap-1 sm:grid-cols-2">
					{#each items as i (i.value)}
						<label class="flex items-center gap-2 text-sm">
							<input
								type="checkbox"
								class="rounded"
								name={i.name}
								value={i.value}
								checked={i.checked}
							/>
							{i.label}
						</label>
					{/each}
				</div>
			</details>
		{/snippet}
		{@render group(
			m.field_linked_categories(),
			links.category.length > 0,
			categories.map((c) => ({
				name: 'category',
				value: c,
				label: categoryLabel(c),
				checked: links.category.includes(c)
			}))
		)}
		{@render group(
			m.nav_species(),
			links.species.length > 0,
			options.species.map((s) => ({
				name: 'species',
				value: String(s.id),
				label: s.name,
				checked: links.species.includes(s.id)
			}))
		)}
		{#if options.varieties.length}
			{@render group(
				m.count_varieties(),
				links.variety.length > 0,
				options.varieties.map((v) => ({
					name: 'variety',
					value: String(v.id),
					label: `${v.speciesName} ${v.name}`,
					checked: links.variety.includes(v.id)
				}))
			)}
		{/if}
		{#if options.products.length}
			{@render group(
				m.nav_products(),
				links.product.length > 0,
				options.products.map((p) => ({
					name: 'product',
					value: String(p.id),
					label: p.name,
					checked: links.product.includes(p.id)
				}))
			)}
		{/if}
	</fieldset>

	<div class="grid gap-4 sm:grid-cols-2">
		<Field label={m.field_tags()} id="tags" hint={m.field_tags_hint()} error={errors.tags}>
			<input class="input" id="tags" name="tags" value={values.tags ?? ''} />
		</Field>
		<Field label={m.field_source()} id="source" error={errors.source}>
			<input class="input" id="source" name="source" value={values.source ?? ''} />
		</Field>
	</div>
</FormShell>
