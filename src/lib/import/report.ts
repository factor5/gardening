/** A short Markdown summary of an import run, for the person running it. */
import type { Bundle } from './types.ts';

export function report(bundle: Bundle): string {
	const counts: [string, number][] = [
		['Species', bundle.species.length],
		['Varieties', bundle.varieties.length],
		['Locations', bundle.locations.length],
		['Plants', bundle.plants.length],
		['Products', bundle.products.length],
		['Notes', bundle.notes.length],
		['Activities', bundle.activities.length],
		['Plant details from orders and lists', bundle.plantUpdates.length],
		['Lines for review', bundle.reviews.length]
	];
	const reasons = new Map<string, number>();
	for (const r of bundle.reviews) reasons.set(r.reason, (reasons.get(r.reason) ?? 0) + 1);

	const lines = [
		'# Import report',
		'',
		...counts.map(([label, n]) => `- ${label}: ${n}`),
		...(bundle.skipped.length ? [`- Left out on purpose: ${bundle.skipped.join(', ')}`] : []),
		'',
		'## Why lines go to review',
		'',
		...[...reasons].sort((a, b) => b[1] - a[1]).map(([reason, n]) => `- ${reason}: ${n}`),
		'',
		'## Lines for review',
		''
	];
	for (const r of bundle.reviews) {
		lines.push(`- **${r.reason}** (${r.kind}): ${r.text.replace(/\n/g, ' / ')}`);
	}
	return `${lines.join('\n')}\n`;
}
