<script lang="ts">
	import { resolve } from '$app/paths';
	import SpeciesForm from '#lib/components/forms/SpeciesForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>{m.species_new()} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{m.species_new()}</h1>
<SpeciesForm values={form?.values ?? {}} errors={form?.errors} cancelHref={resolve('/species')} />
