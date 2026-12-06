<script lang="ts">
	import { resolve } from '$app/paths';
	import ProductForm from '#lib/components/forms/ProductForm.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>{m.product_new()} · {m.app_name()}</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">{m.product_new()}</h1>
<ProductForm values={form?.values ?? {}} errors={form?.errors} cancelHref={resolve('/products')} />
