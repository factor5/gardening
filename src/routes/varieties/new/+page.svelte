<script lang="ts">
	import { resolve } from '$app/paths';
	import VarietyForm from '#lib/components/forms/VarietyForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const cancelHref = $derived(
		data.values.speciesId
			? resolve('/species/[id]', { id: data.values.speciesId })
			: resolve('/species')
	);
</script>

<svelte:head><title>{m.variety_new()} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{m.variety_new()}</h1>
<VarietyForm
	values={form?.values ?? data.values}
	errors={form?.errors}
	species={data.species}
	{cancelHref}
/>
