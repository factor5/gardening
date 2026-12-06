<script lang="ts">
	import { resolve } from '$app/paths';
	import NoteForm from '#lib/components/forms/NoteForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>{m.note_new()} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{m.note_new()}</h1>
<NoteForm
	values={form?.values ?? {}}
	links={form?.links ?? data.links}
	errors={form?.errors}
	options={data.options}
	cancelHref={resolve('/notes')}
/>
