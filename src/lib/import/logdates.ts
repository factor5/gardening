/**
 * Dates at the start of activity-log lines ("05.11. засят пипер", "4 Март:",
 * "Април: ...", "~05.05.") and the rule that decides between day.month and
 * month.day (docs/data-import.md, "Known data problems").
 */
import type { DateChoice } from './types.ts';

const MONTHS: Record<string, number> = {
	януари: 1,
	февруари: 2,
	март: 3,
	април: 4,
	май: 5,
	юни: 6,
	юли: 7,
	август: 8,
	септември: 9,
	октомври: 10,
	ноември: 11,
	декември: 12
};

const pad = (n: number) => String(n).padStart(2, '0');
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const validDay = (y: number, m: number, d: number) =>
	m >= 1 && m <= 12 && d >= 1 && d <= lastDay(y, m);
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

export interface LogDate {
	/** The date as written, e.g. "05.11." or "Април". */
	text: string;
	/** The rest of the line. */
	rest: string;
	/** Possible readings; one when the date is clear, none when it is missing ("????"). */
	choices: (DateChoice & { order?: 'dm' | 'md' })[];
	approximate: boolean;
}

/** Read the date at the start of a log line, for a year section. Null when the line has none. */
export function readLogDate(line: string, year: number): LogDate | null {
	let m: RegExpMatchArray | null;

	// 05.11. / 05.11 / 01,31, / ~05.05. / 27.11.: (two numbers, any order)
	if ((m = line.match(/^(~|≈)?\s*(\d{1,2})[.,](\d{1,2})(?![\d])[.,]?\s*:?\s*(.*)$/s))) {
		const a = +m[2];
		const b = +m[3];
		const choices: LogDate['choices'] = [];
		if (validDay(year, b, a))
			choices.push({
				from: iso(year, b, a),
				to: iso(year, b, a),
				// "05.05." reads the same both ways, so it says nothing about the habit.
				...(a !== b && { order: 'dm' as const })
			});
		if (a !== b && validDay(year, a, b))
			choices.push({ from: iso(year, a, b), to: iso(year, a, b), order: 'md' });
		const text = line.slice(0, line.length - m[4].length).trim();
		return { text, rest: m[4].trim(), choices, approximate: !!m[1] };
	}

	// 4 Март: ...
	if ((m = line.match(/^(\d{1,2})\s+(\p{L}+)\s*:?\s*(.*)$/su))) {
		const month = MONTHS[m[2].toLowerCase()];
		if (month && validDay(year, month, +m[1])) {
			const text = line.slice(0, line.length - m[3].length).trim();
			const d = iso(year, month, +m[1]);
			return { text, rest: m[3].trim(), choices: [{ from: d, to: d }], approximate: false };
		}
	}

	// Април: ... / Ноември засяти: ... (the whole month)
	if ((m = line.match(/^(\p{L}+)(?!\p{L})\s*:?\s*(.*)$/su))) {
		const month = MONTHS[m[1].toLowerCase()];
		if (month) {
			return {
				text: m[1],
				rest: m[2].trim(),
				choices: [{ from: iso(year, month, 1), to: iso(year, month, lastDay(year, month)) }],
				approximate: true
			};
		}
	}

	// ???? Зимно Пръскане (date unknown)
	if ((m = line.match(/^\?{2,}\s*(.*)$/s))) {
		return { text: '????', rest: m[1].trim(), choices: [], approximate: true };
	}

	return null;
}

/**
 * Pick one reading for each entry of a log sequence.
 *
 * A reading is accepted when it is the only valid one, or when it is the only
 * one that keeps the log in date order. When both keep the order, the year's
 * own habit decides (if the clear entries of that year all use one order).
 * Otherwise the entry is left undecided (null) and goes to review.
 */
export function resolveSequence(
	entries: LogDate['choices'][],
	habit: 'dm' | 'md' | null
): (number | null)[] {
	const n = entries.length;
	// f[i][c]: longest in-order chain ending at entry i read as choice c; b: starting there.
	const f = entries.map((cs) => cs.map(() => 1));
	const b = entries.map((cs) => cs.map(() => 1));
	for (let i = 0; i < n; i++)
		for (let c = 0; c < entries[i].length; c++)
			for (let j = 0; j < i; j++)
				for (let k = 0; k < entries[j].length; k++)
					if (entries[j][k].from <= entries[i][c].from) f[i][c] = Math.max(f[i][c], f[j][k] + 1);
	for (let i = n - 1; i >= 0; i--)
		for (let c = 0; c < entries[i].length; c++)
			for (let j = i + 1; j < n; j++)
				for (let k = 0; k < entries[j].length; k++)
					if (entries[i][c].from <= entries[j][k].from) b[i][c] = Math.max(b[i][c], b[j][k] + 1);
	let best = 0;
	for (let i = 0; i < n; i++)
		for (let c = 0; c < entries[i].length; c++) best = Math.max(best, f[i][c] + b[i][c] - 1);

	return entries.map((cs, i) => {
		if (cs.length === 0) return null;
		if (cs.length === 1) return 0;
		const winners = cs.map((_, c) => c).filter((c) => f[i][c] + b[i][c] - 1 === best);
		if (winners.length === 1) return winners[0];
		if (winners.length > 1 && habit) {
			const byHabit = winners.filter((c) => (cs[c] as { order?: string }).order === habit);
			if (byHabit.length === 1) return byHabit[0];
		}
		return null;
	});
}

/** The order a year's clear dates use, if they agree (at least 3, and 80% one way). */
export function yearHabit(entries: LogDate['choices'][]): 'dm' | 'md' | null {
	let dm = 0;
	let md = 0;
	for (const cs of entries) {
		if (cs.length !== 1 || !cs[0].order) continue;
		if (cs[0].order === 'dm') dm++;
		else md++;
	}
	const total = dm + md;
	if (total < 3) return null;
	if (dm / total >= 0.8) return 'dm';
	if (md / total >= 0.8) return 'md';
	return null;
}

const MONTH_NAMES = [
	'Януари',
	'Февруари',
	'Март',
	'Април',
	'Май',
	'Юни',
	'Юли',
	'Август',
	'Септември',
	'Октомври',
	'Ноември',
	'Декември'
];

/** "2023-11-05" → "05.11.2023"; a whole month → "Ноември 2023". */
export function dateLabel(d: DateChoice, approximate = false): string {
	const [y, m, day] = d.from.split('-');
	const wholeMonth =
		d.from.endsWith('-01') && d.to.slice(0, 7) === d.from.slice(0, 7) && d.to !== d.from;
	const text = wholeMonth ? `${MONTH_NAMES[+m - 1]} ${y}` : `${day}.${m}.${y}`;
	return approximate && !wholeMonth ? `~${text}` : text;
}
