/**
 * Approximate dates, as people write them in a garden journal:
 * "2021-04-15", "15.04.2021", "04.2021", "Април 2021", "есента на 2020", "2021".
 * The original text is always kept; the parsed range is for sorting and filters.
 */

export interface DateRange {
	/** ISO date, inclusive. */
	from: string;
	/** ISO date, inclusive. */
	to: string;
}

const MONTHS: Record<string, number> = {};
const monthNames: [number, string[]][] = [
	[1, ['януари', 'яну', 'january', 'jan']],
	[2, ['февруари', 'фев', 'february', 'feb']],
	[3, ['март', 'march', 'mar']],
	[4, ['април', 'апр', 'april', 'apr']],
	[5, ['май', 'may']],
	[6, ['юни', 'june', 'jun']],
	[7, ['юли', 'july', 'jul']],
	[8, ['август', 'авг', 'august', 'aug']],
	[9, ['септември', 'сеп', 'септ', 'september', 'sep', 'sept']],
	[10, ['октомври', 'окт', 'october', 'oct']],
	[11, ['ноември', 'ное', 'november', 'nov']],
	[12, ['декември', 'дек', 'december', 'dec']]
];
for (const [n, names] of monthNames) for (const name of names) MONTHS[name] = n;

/** Season → [first month, last month]. Winter is taken as December of that year to February of the next. */
const SEASONS: Record<string, [number, number]> = {};
const seasonNames: [[number, number], string[]][] = [
	[
		[3, 5],
		['пролет', 'пролетта', 'spring']
	],
	[
		[6, 8],
		['лято', 'лятото', 'summer']
	],
	[
		[9, 11],
		['есен', 'есента', 'autumn', 'fall']
	],
	[
		[12, 14],
		['зима', 'зимата', 'winter']
	]
];
for (const [range, names] of seasonNames) for (const name of names) SEASONS[name] = range;

const pad = (n: number) => String(n).padStart(2, '0');

function lastDay(year: number, month: number): number {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isValidDay(year: number, month: number, day: number): boolean {
	return month >= 1 && month <= 12 && day >= 1 && day <= lastDay(year, month);
}

function monthRange(year: number, first: number, last: number): DateRange {
	const endYear = year + Math.floor((last - 1) / 12);
	const endMonth = ((last - 1) % 12) + 1;
	return {
		from: `${year}-${pad(first)}-01`,
		to: `${endYear}-${pad(endMonth)}-${pad(lastDay(endYear, endMonth))}`
	};
}

function day(year: number, month: number, d: number): DateRange | null {
	if (!isValidDay(year, month, d)) return null;
	const iso = `${year}-${pad(month)}-${pad(d)}`;
	return { from: iso, to: iso };
}

/**
 * Parse an approximate date. Returns null when the text cannot be read; the
 * caller then keeps only the text.
 */
export function parseApproxDate(input: string): DateRange | null {
	const text = input
		.trim()
		.toLowerCase()
		.replace(/^[~≈]|^около\s+|^ок\.\s*|^about\s+|^c\.\s*/u, '')
		.replace(/\s*г\.?$/u, '')
		.trim();
	if (!text) return null;

	let m: RegExpMatchArray | null;

	// 2021-04-15, 2021-04
	if ((m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return day(+m[1], +m[2], +m[3]);
	if ((m = text.match(/^(\d{4})-(\d{1,2})$/)))
		return +m[2] >= 1 && +m[2] <= 12 ? monthRange(+m[1], +m[2], +m[2]) : null;

	// 15.04.2021, 15/04/2021
	if ((m = text.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) return day(+m[3], +m[2], +m[1]);

	// 04.2021
	if ((m = text.match(/^(\d{1,2})[./](\d{4})$/)))
		return +m[1] >= 1 && +m[1] <= 12 ? monthRange(+m[2], +m[1], +m[1]) : null;

	// 2021
	if ((m = text.match(/^(\d{4})$/))) return monthRange(+m[1], 1, 12);

	// 15 април 2021
	if ((m = text.match(/^(\d{1,2})\s+(\p{L}+)\.?\s+(\d{4})$/u))) {
		const month = MONTHS[m[2]];
		return month ? day(+m[3], month, +m[1]) : null;
	}

	// април 2021, есента на 2020, началото на април 2021 (taken as the whole month)
	if (
		(m = text.match(
			/^(?:(?:началото|средата|края)\s+на\s+)?(\p{L}+)\.?\s+(?:на\s+|of\s+)?(\d{4})$/u
		))
	) {
		const month = MONTHS[m[1]];
		if (month) return monthRange(+m[2], month, month);
		const season = SEASONS[m[1]];
		if (season) return monthRange(+m[2], season[0], season[1]);
	}

	return null;
}

/** Today's date as ISO (UTC). */
export const todayIso = () => new Date().toISOString().slice(0, 10);
