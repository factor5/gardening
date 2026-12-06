<script lang="ts">
	import Field from '#lib/components/Field.svelte';
	import { dateLabel } from '#lib/import/logdates.ts';
	import type { DateChoice } from '#lib/import/types.ts';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		dates: DateChoice[];
		dateText: string;
		values: Record<string, string>;
		errors: Record<string, string>;
	}
	let { dates, dateText, values, errors }: Props = $props();

	// svelte-ignore state_referenced_locally
	let pick = $state(values.date ?? (dates.length ? '0' : 'custom'));
</script>

<fieldset class="flex flex-col gap-2">
	<legend class="mb-1 text-sm font-medium">
		{m.review_date()}
		{#if dateText}<span class="muted">· „{dateText}“</span>{/if}
	</legend>
	<input type="hidden" name="dateText" value={dateText} />
	{#each dates as d, i (i)}
		<label class="flex items-center gap-2">
			<input type="radio" name="date" value={String(i)} bind:group={pick} />
			{dateLabel(d)}
		</label>
	{/each}
	<label class="flex items-center gap-2">
		<input type="radio" name="date" value="custom" bind:group={pick} />
		{m.review_date_custom()}
	</label>
	{#if pick === 'custom'}
		<Field
			label={m.review_date_custom()}
			id="dateCustom"
			error={errors.dateCustom}
			hint={m.review_date_custom_hint()}
		>
			<input
				class="input"
				id="dateCustom"
				name="dateCustom"
				value={values.dateCustom ?? ''}
				aria-invalid={!!errors.dateCustom}
			/>
		</Field>
	{/if}
</fieldset>
