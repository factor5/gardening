/** Small text helpers for the import. */

/** Lower case, "ѝ"/"ё" folded, punctuation and extra spaces removed. Used to compare names. */
export function fold(text: string): string {
	return text
		.toLowerCase()
		.replace(/ѝ/g, 'и')
		.replace(/ё/g, 'е')
		.replace(/[„“”"'’`«»().,;:!?*_\\/]+/g, ' ')
		.replace(/[\s\u00a0-]+/g, ' ')
		.trim();
}

/** Like fold(), with all spaces removed: "Флинт Макс" and "флинтмакс" compare equal. */
export const squash = (text: string) => fold(text).replace(/\s+/g, '');

/** Undo the backslash escapes of a Markdown export ("1\." → "1.", "\~05.05." → "~05.05."). */
export function unescapeMd(text: string): string {
	return text.replace(/\\([\\`*_{}[\]()#+\-.!~|<>])/g, '$1');
}

/** Upper-case the first letter. */
export const capitalize = (text: string) =>
	text ? text.charAt(0).toLocaleUpperCase('bg') + text.slice(1) : text;

/** Edit distance, for spelling variants ("боролезов" / "бордолезов"). */
export function editDistance(a: string, b: string): number {
	if (a === b) return 0;
	if (!a.length) return b.length;
	if (!b.length) return a.length;
	let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const cur = [i];
		for (let j = 1; j <= b.length; j++) {
			cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		}
		prev = cur;
	}
	return prev[b.length];
}

/**
 * A short, stable key for a piece of the doc (FNV-1a, 64 bits, as hex).
 * Re-running the import on the same text gives the same key (Q5).
 */
export function hashKey(...parts: (string | number)[]): string {
	let h1 = 0x811c9dc5;
	let h2 = 0x01000193 ^ 0x5bd1e995;
	const text = parts.join('␟');
	for (let i = 0; i < text.length; i++) {
		const c = text.charCodeAt(i);
		h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
		h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
		h2 ^= h2 >>> 15;
	}
	return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}
