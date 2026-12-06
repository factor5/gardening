<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, locales, setLocale } from '#lib/paraglide/runtime.js';
	import type { Theme } from '#lib/theme.ts';
	import icon from '#lib/assets/icon.svg';
	import './layout.css';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// svelte-ignore state_referenced_locally
	let theme = $state<Theme>(data.theme);

	const sections = $derived([
		{ href: resolve('/plants'), label: m.nav_plants() },
		{ href: resolve('/species'), label: m.nav_species() },
		{ href: resolve('/locations'), label: m.nav_locations() },
		{ href: resolve('/products'), label: m.nav_products() },
		{ href: resolve('/notes'), label: m.nav_notes() },
		{ href: resolve('/import'), label: m.nav_import(), badge: data.openReviews }
	]);
	const isCurrent = (href: string) =>
		page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.classList.remove('dark', 'light');
		document.documentElement.classList.add(theme);
		document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
	}
</script>

<svelte:head>
	<link rel="icon" href={icon} />
	<title>{m.app_name()}</title>
</svelte:head>

<header class="border-b border-stone-200 bg-white/80 dark:border-stone-800 dark:bg-stone-900/80">
	<div class="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
		<a href={resolve('/')} class="flex items-center gap-2 text-lg font-semibold">
			<img src={icon} alt="" class="size-7" />
			{m.app_name()}
		</a>
		<span class="flex-1"></span>
		<label class="sr-only" for="lang">{m.language()}</label>
		<select
			id="lang"
			class="rounded-md border-stone-300 bg-transparent py-1 pr-8 text-sm dark:border-stone-700"
			value={getLocale()}
			onchange={(e) => setLocale(e.currentTarget.value as (typeof locales)[number])}
		>
			{#each locales as locale (locale)}
				<option value={locale}>{locale.toUpperCase()}</option>
			{/each}
		</select>
		<button
			type="button"
			class="rounded-md border border-stone-300 px-2 py-1 text-sm dark:border-stone-700"
			onclick={toggleTheme}
			aria-label={theme === 'dark' ? m.theme_toggle_to_light() : m.theme_toggle_to_dark()}
			title={theme === 'dark' ? m.theme_toggle_to_light() : m.theme_toggle_to_dark()}
		>
			<span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
		</button>
	</div>
	<nav aria-label={m.nav_main()} class="mx-auto max-w-4xl overflow-x-auto px-2">
		<ul class="flex gap-1 pb-2 text-sm whitespace-nowrap">
			{#each sections as s (s.href)}
				<li>
					<a
						href={s.href}
						aria-current={isCurrent(s.href) ? 'page' : undefined}
						class="block rounded-md px-3 py-1.5 hover:bg-stone-100 aria-[current=page]:bg-green-700 aria-[current=page]:text-white dark:hover:bg-stone-800"
					>
						{s.label}
						{#if 'badge' in s && s.badge}
							<span
								class="ml-1 rounded-full bg-amber-200 px-1.5 text-xs text-amber-900 tabular-nums dark:bg-amber-800 dark:text-amber-100"
							>
								{s.badge}
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<main class="mx-auto max-w-4xl px-4 py-6">
	{@render children()}
</main>
