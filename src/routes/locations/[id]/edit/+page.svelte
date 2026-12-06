<script lang="ts">
	import { resolve } from '$app/paths';
	import LocationForm from '#lib/components/forms/LocationForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>{data.name} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{data.name}</h1>
<LocationForm
	values={form?.values ?? data.values}
	errors={form?.errors}
	parents={data.parents}
	cancelHref={resolve('/locations/[id]', { id: String(data.id) })}
/>
