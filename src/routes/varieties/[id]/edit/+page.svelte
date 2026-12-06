<script lang="ts">
	import { resolve } from '$app/paths';
	import VarietyForm from '#lib/components/forms/VarietyForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>{data.name} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{data.name}</h1>
<VarietyForm
	values={form?.values ?? data.values}
	errors={form?.errors}
	species={data.species}
	cancelHref={resolve('/varieties/[id]', { id: String(data.id) })}
/>
