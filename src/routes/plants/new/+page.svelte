<script lang="ts">
	import { resolve } from '$app/paths';
	import PlantForm from '#lib/components/forms/PlantForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>{m.plant_new()} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{m.plant_new()}</h1>
<PlantForm
	values={form?.values ?? data.values}
	errors={form?.errors}
	species={data.species}
	varieties={data.varieties}
	locations={data.locations}
	cancelHref={resolve('/plants')}
/>
