/**
 * Turn the doc's sections into a bundle of records and review items.
 *
 * Rule of thumb (docs/data-import.md): a record is created directly only when
 * every word of its line is understood and its date is clear. Anything else
 * becomes a review item with the import's best guess, so nothing is guessed
 * silently and nothing is lost.
 */
import { flatten, itemText, sectionMarkdown, type DocLine, type Section } from './doc.ts';
import { dateLabel, readLogDate, resolveSequence, yearHabit, type LogDate } from './logdates.ts';

export { dateLabel };
import { capitalize, fold, hashKey, squash } from './text.ts';
import type {
	ActivityDraft,
	ActivityType,
	Bundle,
	Category,
	DateChoice,
	PlantDetails,
	PlantDraft,
	PlantRec,
	ProductKind,
	ProductRec,
	Proposal,
	Source,
	SpeciesRec,
	VarietyRec
} from './types.ts';
import { emptyBundle } from './types.ts';
import {
	findProduct,
	findSpecies,
	isFertilizer,
	speciesEntry,
	splitWords,
	tokenize,
	type Token
} from './vocab.ts';
import { parseApproxDate } from '../dates.ts';

export interface ExtractOptions {
	/** Link to the Google Doc; every imported record links back to it. */
	docUrl?: string | null;
}

/** Keys used to compare variety names: case and spacing ignored, or word order ignored. */
export const varietyKeys = (name: string) => [
	squash(name),
	splitWords(name)
		.map((w) => squash(w))
		.filter(Boolean)
		.sort()
		.join(' ')
];

/** "Супер Ран Болгар" = "Суперран болгар"; "Червена колонна" = "Колонна червена". */
export const sameVariety = (a: string, b: string) => {
	const [a1, a2] = varietyKeys(a);
	const [b1, b2] = varietyKeys(b);
	return a1 === b1 || a2 === b2;
};

/** Variety name from the words left after the species ("сорт Болгар" → "Болгар"). */
function varietyName(words: string[]): string | undefined {
	const kept = words.filter((w) => !/^(сорт|сорта|лоза|лози)$/i.test(w));
	if (!kept.length) return undefined;
	const text = kept.join(' ');
	// "ЛОЗА МОЛДОВА" → "Молдова"
	const normal = text === text.toUpperCase() && /\p{L}{3}/u.test(text) ? text.toLowerCase() : text;
	return capitalize(normal);
}

const VAGUE = /^(някакв[аоие]?|някакво|нещо|неизвестен|неизвестна)$/i;

export function extract(root: Section, opts: ExtractOptions = {}): Bundle {
	const docUrl = opts.docUrl ?? null;
	const bundle = emptyBundle(docUrl);
	const speciesByName = new Map<string, SpeciesRec>();
	const varieties = new Map<string, VarietyRec>();
	const products = new Map<string, ProductRec>();
	const extraProducts = new Map<string, { name: string; kind: ProductKind }>();
	const locations = new Set<string>();
	const used = new Map<string, number>();

	/** A stable key for a line of a section; repeated identical lines get their own. */
	const keyFor = (path: string[], text: string) => {
		const base = hashKey(path.join('/'), fold(text));
		const n = used.get(base) ?? 0;
		used.set(base, n + 1);
		return n ? hashKey(base, n) : base;
	};
	const src = (path: string[], text: string): Source => ({
		key: keyFor(path, text),
		text,
		anchor: docUrl
	});
	const named = (kind: string, name: string): Source => ({
		key: hashKey(kind, fold(name)),
		text: name,
		anchor: docUrl
	});

	function ensureSpecies(name: string, extra: Partial<SpeciesRec> = {}) {
		let rec = speciesByName.get(name);
		if (!rec) {
			rec = {
				...named('species', name),
				name,
				category: speciesEntry(name)?.category ?? 'other'
			};
			speciesByName.set(name, rec);
			bundle.species.push(rec);
		}
		if (extra.latinName && !rec.latinName) rec.latinName = extra.latinName;
		return rec;
	}

	function ensureVariety(species: string, name: string, extra: Partial<VarietyRec> = {}) {
		ensureSpecies(species);
		const keys = varietyKeys(name).map((k) => `${species}|${k}`);
		let rec = keys.map((k) => varieties.get(k)).find(Boolean);
		if (!rec) {
			rec = { ...named('variety', keys[0]), species, name };
			bundle.varieties.push(rec);
		}
		for (const k of keys) varieties.set(k, rec);
		if (extra.ripening && !rec.ripening) rec.ripening = extra.ripening;
		if (extra.traits) rec.traits = rec.traits ? `${rec.traits}\n\n${extra.traits}` : extra.traits;
		if (extra.links) {
			const all = new Set([...(rec.links?.split('\n') ?? []), extra.links]);
			rec.links = [...all].join('\n');
		}
		return rec;
	}

	function ensureProduct(
		name: string,
		kind: ProductKind,
		extra: { targets?: string; alias?: string } = {}
	) {
		const k = squash(name);
		let rec = products.get(k);
		if (!rec) {
			rec = { ...named('product', name), name, kind, aliases: [] };
			products.set(k, rec);
			bundle.products.push(rec);
		}
		if (extra.targets) {
			const all = new Set([...(rec.targets?.split(', ') ?? []), extra.targets]);
			rec.targets = [...all].join(', ');
		}
		if (extra.alias && squash(extra.alias) !== k && !rec.aliases.includes(extra.alias))
			rec.aliases.push(extra.alias);
		return rec;
	}

	function ensureLocation(name: string) {
		const clean = capitalize(name.trim());
		if (!locations.has(clean)) {
			locations.add(clean);
			bundle.locations.push({ ...named('location', clean), name: clean });
		}
		return clean;
	}

	function review(source: Source, reason: string, proposal: Proposal) {
		bundle.reviews.push({ ...source, kind: proposal.kind, reason, proposal });
	}

	// ---- Product groups ("1. Група препарати за обикновенна мана:" + a list), anywhere in the doc

	const groupKind = (label: string): ProductKind =>
		/акар/i.test(label)
			? 'acaricide'
			: /вредител|инсектицид|въшк|гъсениц|червеи/i.test(label)
				? 'insecticide'
				: /ман|болест|гниене|струпясване|оидиум|фунгицид/i.test(label)
					? 'fungicide'
					: 'other';

	function productGroups(all: { line: DocLine; path: string[] }[]) {
		const handled = new Set<DocLine>();
		all.forEach(({ line }, i) => {
			const h = line.text.match(/^\d+\.\s*(?:група препарати за\s*)?(\p{L}.*?):\s*$/iu);
			const next = all[i + 1]?.line;
			if (!h || !next || next.table) return;
			const label = h[1].trim();
			const kind = groupKind(label);
			const names = next.text
				.replace(/^[-–]\s*/, '')
				.replace(/\.\s*$/, '')
				.split(/\s*,\s*|\s+и\s+/)
				.map((n) => n.trim())
				.filter(Boolean);
			// A list of names, not a paragraph that happens to follow a numbered line.
			if (!names.length || names.some((n) => n.length > 30 || n.split(/\s+/).length > 3)) return;
			for (const n of names) {
				const known = findProduct(n);
				const rec = ensureProduct(known?.name ?? capitalize(n), known?.kind ?? kind, {
					targets: label,
					alias: known ? n : undefined
				});
				extraProducts.set(squash(rec.name), { name: rec.name, kind: rec.kind });
			}
			handled.add(line).add(next);
		});
		for (const { line } of all) {
			// “пирегард “ препарат против оси
			const p = line.text.match(/^[“”"„]?\s*([\p{L}\s]+?)\s*[“”"„]?\s+препарат против\s+(.+)$/u);
			if (p) {
				const rec = ensureProduct(capitalize(p[1].trim()), groupKind(p[2]), {
					targets: p[2].trim()
				});
				extraProducts.set(squash(rec.name), { name: rec.name, kind: rec.kind });
				handled.add(line);
			}
		}
		return handled;
	}

	// ---- Reading a log line

	interface Reading {
		drafts: (ActivityDraft & { doses: Record<string, string> })[];
		unknown: string[];
		note?: string;
		doubt: boolean;
		species: string[];
		categories: Category[];
	}

	const DOSE =
		/(\d+(?:[.,]\d+)?\s*%(?:-?ов)?|\d+(?:[.,]\d+)?\s*(?:гр|г|мл|л|кг)\.?(?:\s*\/\s*\d*\s*(?:л|дка)\.?)?)/giu;

	function readActivity(text: string, contextType?: ActivityType): Reading {
		const notes: string[] = [];
		let body = text.replace(/\(([^)]*)\)/g, (_, n: string) => {
			notes.push(n.trim());
			return ' ';
		});
		// "(без лозите и вишна)": the targets have exceptions, so a person decides.
		const doubt = /\?|…|\.\.\./.test(body) || notes.some((n) => /(^|\s)без\s/i.test(n));
		body = body.replace(/[?…]+/g, ' ');
		const byType = new Map<ActivityType, Reading['drafts'][number]>();
		const draft = (type: ActivityType) => {
			let d = byType.get(type);
			if (!d) {
				d = { type, products: [], species: [], categories: [], doses: {} };
				byType.set(type, d);
			}
			return d;
		};
		const unknown: string[] = [];
		const species = new Set<string>();
		const categories = new Set<Category>();

		for (const clause of body.split(/\s*[,;+:]\s*/)) {
			if (!clause.trim()) continue;
			const doses: string[] = [];
			const plain = clause.replace(DOSE, (d) => {
				doses.push(d.trim());
				return ' ';
			});
			const tokens = tokenize(plain, extraProducts);
			const actions = tokens
				.filter((t) => t.kind === 'action')
				.map((t) => (t as { type: ActivityType }).type);
			const prods = tokens.filter(
				(t): t is Token & { kind: 'product'; name: string } => t.kind === 'product'
			);
			for (const t of tokens) {
				if (t.kind === 'species') species.add(t.name);
				else if (t.kind === 'category') t.keys.forEach((k) => categories.add(k));
				else if (t.kind === 'unknown') unknown.push(t.text);
				else if (t.kind === 'product') {
					const known = findProduct(t.text, extraProducts);
					if (known) ensureProduct(known.name, known.kind, { alias: t.text });
				}
			}
			for (const a of actions) draft(a);
			for (const p of prods) {
				const kind = products.get(squash(p.name))?.kind ?? 'other';
				const own = actions.find((a) => a !== 'spray');
				const type = own ?? (isFertilizer(kind) ? 'fertilize' : (contextType ?? 'spray'));
				const d = draft(type === 'fertilize' || own ? type : 'spray');
				if (!d.products.includes(p.name)) d.products.push(p.name);
				if (doses.length) d.doses[p.name] = doses.join(', ');
			}
		}
		const drafts = [...byType.values()];
		for (const d of drafts) {
			d.species = [...species];
			d.categories = [...categories];
		}
		return {
			drafts,
			unknown,
			doubt,
			note: notes.length ? notes.join('; ') : undefined,
			species: [...species],
			categories: [...categories]
		};
	}

	// ---- Reading a planting line

	interface PlantingItem extends PlantDraft {
		doubt: boolean;
		vegetable: boolean;
	}

	function readPlanting(text: string): {
		items: PlantingItem[];
		type: 'plant' | 'transplant';
		doubt: boolean;
		note?: string;
	} {
		let type: 'plant' | 'transplant' = 'plant';
		let doubt = /\?|…/.test(text);
		const items: PlantingItem[] = [];
		const notes: string[] = [];

		// Each list item may start with its own species ("лози: ..."); the rest of the text is one list.
		for (const part of text.split('\n')) {
			let header: string | undefined;
			let rest = part;
			const h = part.match(/^([^:,(]{2,40}):\s*(.*)$/s);
			if (h) {
				const t = tokenize(h[1]);
				const sp = t.filter((x) => x.kind === 'species');
				const onlyKnown = t.every((x) => x.kind !== 'unknown');
				if (onlyKnown) {
					for (const x of t)
						if (x.kind === 'action' && x.type === 'transplant') type = 'transplant';
					if (sp.length === 1) header = (sp[0] as { name: string }).name;
					rest = h[2];
				}
			}
			// A place for the whole line: "в лехите", "до оградата отвън", "в контейнери 12бр".
			let lineLocation: string | undefined;
			rest = rest.replace(/\s+(на\s+(?:мястото\s+на|същото\s+място)[^,(]*)/iu, (_, n: string) => {
				notes.push(n.trim());
				doubt = true;
				return ' ';
			});
			rest = rest.replace(
				/\s+((?:до|в|във|отвън)\s+(?:оградата|лехите|лехата|контейнери|контейнер|вратата)(?:\s+отвън)?)/iu,
				(_, loc: string) => {
					lineLocation = loc;
					return ' ';
				}
			);

			const pieces = rest
				.split(/\s*,\s*|\s+и\s+/)
				.map((p) => p.trim())
				.filter(Boolean);
			for (const piece of pieces) {
				let p = piece.replace(/\.$/, '');
				let location = lineLocation;
				p = p.replace(/\(([^)]*)\)/g, (_, inner: string) => {
					if (/оград|вътре|вън|ляво|дясно|място|външна|вътрешна/i.test(inner))
						location = inner.trim();
					else notes.push(inner.trim());
					doubt = true;
					return ' ';
				});
				let quantity = 1;
				let hasQuantity = false;
				p = p.replace(/(\d+)\s*[xх×]\s*(\d+)\s*(?:бр\.?)?/iu, (_, a: string, b: string) => {
					quantity = +a * +b;
					hasQuantity = true;
					return ' ';
				});
				p = p.replace(/(?:^|\s)[xх×]\s*(\d+)\b/iu, (_, a: string) => {
					quantity = +a;
					hasQuantity = true;
					return ' ';
				});
				p = p.replace(/(?:^|\s)(\d+)\s*(?:бр\.?)?(?=\s|$)/iu, (_, a: string) => {
					quantity = +a;
					hasQuantity = true;
					return ' ';
				});
				const words = splitWords(p);
				const tokens = tokenize(p);
				for (const t of tokens)
					if (t.kind === 'action' && t.type === 'transplant') type = 'transplant';
				const sp = tokens.filter((t) => t.kind === 'species') as (Token & { name: string })[];
				const rest = tokens.filter((t) => t.kind === 'unknown');
				const onlyNumbers =
					!sp.length &&
					!rest.length &&
					words.every((w) => /^\d+$/.test(w) || tokens.some((t) => t.kind !== 'unknown'));
				if (!sp.length && !rest.length) {
					// "25бр" after "малини сорт X": the count of the item before it.
					if (hasQuantity && items.length) items[items.length - 1].quantity = quantity;
					else if (onlyNumbers && items.length) continue;
					continue;
				}
				let speciesName = sp[0]?.name ?? header;
				if (sp.length > 1) doubt = true;
				if (!sp.length) {
					if (header === undefined) doubt = true;
					speciesName ??= items[items.length - 1]?.species;
				}
				if (!speciesName) {
					doubt = true;
					continue;
				}
				const varietyWords = rest.map((t) => words.slice(t.start, t.end).join(' '));
				if (varietyWords.some((w) => VAGUE.test(w))) doubt = true;
				const variety = varietyWords.some((w) => VAGUE.test(w))
					? undefined
					: varietyName(varietyWords);
				items.push({
					species: speciesName,
					variety,
					quantity,
					location,
					doubt: false,
					vegetable: speciesEntry(speciesName)?.category === 'vegetable'
				});
			}
		}
		// "2бр круши, конферанс, вилямс": the count names how many follow.
		if (items.length > 2 && !items[0].variety && items[0].quantity === items.length - 1) {
			const first = items.shift()!;
			for (const it of items) {
				it.species = first.species;
				it.quantity = 1;
			}
		}
		if (!items.length) doubt = true;
		return { items, type, doubt, note: notes.length ? notes.join('; ') : undefined };
	}

	// ---- Activity log: one year

	interface Entry {
		date: LogDate | null;
		lines: DocLine[];
		seq: number;
		/** Index of the chosen date reading. */
		pick: number | null;
		context?: ActivityType;
		/** The first line ends with ":", so the list items below belong to it. */
		header: boolean;
	}

	function logYear(section: Section, year: number, skip: Set<DocLine>) {
		const all = flatten(section);
		const entries: Entry[] = [];
		const orderRows: { line: DocLine; path: string[] }[] = [];
		let seq = 0;
		let context: ActivityType | undefined;

		for (const { line, path } of all) {
			if (skip.has(line)) continue;
			if (line.table) {
				orderRows.push({ line, path });
				continue;
			}
			const head = line.text.match(/^(\p{L}+)\s*:$/u);
			if (head) {
				const t = tokenize(head[1]);
				if (t.length === 1 && t[0].kind === 'action') {
					context = t[0].type;
					seq++;
					continue;
				}
			}
			const date = readLogDate(line.text, year);
			const last = entries[entries.length - 1];
			if (date) {
				entries.push({
					date,
					lines: [line],
					seq,
					pick: null,
					context,
					header: /:\s*$/.test(line.text)
				});
				continue;
			}
			if (line.bullet && last?.header) {
				last.lines.push(line);
				continue;
			}
			// A plain list of crops, one per line ("Пипер", "Лук" ...): species.
			const tokens = tokenize(line.text);
			if (tokens.length === 1 && tokens[0].kind === 'species' && !/:\s*$/.test(line.text)) {
				ensureSpecies((tokens[0] as { name: string }).name);
				continue;
			}
			entries.push({
				date: null,
				lines: [line],
				seq,
				pick: null,
				context,
				header: /:\s*$/.test(line.text)
			});
		}

		const habit = yearHabit(entries.filter((e) => e.date).map((e) => e.date!.choices));
		for (let s = 0; s <= seq; s++) {
			const group = entries.filter((e) => e.seq === s && e.date);
			const picks = resolveSequence(
				group.map((e) => e.date!.choices),
				habit
			);
			group.forEach((e, i) => (e.pick = picks[i]));
		}

		let previous: DateChoice | undefined;
		let previousPlanting = false;
		const path = section.path;
		for (const e of entries) {
			const text = e.lines.map((l) => l.text).join('\n');
			const source = src(path, text);
			const chosen = e.date && e.pick !== null ? e.date.choices[e.pick] : undefined;
			const dateText = e.date?.text.replace(/[:\s]+$/, '') ?? '';
			const choices = e.date ? e.date.choices.map(({ from, to }) => ({ from, to })) : [];
			if (e.date && e.pick !== null) choices.unshift(...choices.splice(e.pick, 1));
			const dates: DateChoice[] = e.date ? choices : previous ? [previous] : [];
			const body = [
				e.date?.rest ?? e.lines[0].text,
				...e.lines.slice(1).map((l) => itemText(l.text))
			].join('\n');
			const dateReason = !e.date
				? 'no_date'
				: !e.date.choices.length
					? 'unknown_date'
					: chosen
						? null
						: 'ambiguous_date';

			const bodyTokens = tokenize(body);
			const actions = bodyTokens
				.filter((t) => t.kind === 'action')
				.map((t) => (t as { type: ActivityType }).type);
			const planting = actions.includes('plant') || actions.includes('transplant');
			const continues =
				!e.date &&
				previousPlanting &&
				!actions.length &&
				bodyTokens.some((t) => t.kind === 'species');
			if (planting || continues) {
				const p = readPlanting(
					body.replace(/^\p{L}+\s*:?\s*/u, (w) =>
						tokenize(w).some((t) => t.kind === 'action') ? '' : w
					)
				);
				if (actions.includes('transplant')) p.type = 'transplant';
				const reason =
					dateReason ??
					(p.type === 'transplant' ? 'transplant' : p.doubt ? 'unclear_plants' : null);
				if (reason || !chosen) {
					review(source, reason ?? 'unclear_plants', {
						kind: 'planting',
						dateText,
						dates,
						type: p.type,
						plants: p.items.map(({ species, variety, quantity, location, label }) => ({
							species,
							variety,
							quantity,
							location,
							label
						})),
						note: p.note
					});
				} else {
					plantingRecords(source, dateText, chosen, e.date!.approximate, p.items, p.note);
				}
				previousPlanting = true;
				if (chosen) previous = { from: chosen.from, to: chosen.to };
				continue;
			}
			previousPlanting = false;

			if (e.header && !e.date) {
				const r = readActivity(body);
				review(source, 'not_understood', {
					kind: 'text',
					title: capitalize(e.lines[0].text.replace(/:\s*$/, '')),
					body: text,
					species: r.species,
					categories: r.categories
				});
				continue;
			}

			const r = readActivity(body, e.context);
			const reason =
				dateReason ??
				(r.doubt
					? 'marked_unsure'
					: r.unknown.length
						? 'unknown_words'
						: !r.drafts.length
							? 'not_understood'
							: null);
			if (reason || !chosen) {
				review({ ...source }, reason ?? 'not_understood', {
					kind: 'activity',
					dateText,
					dates,
					activities: r.drafts.map(({ type, products, species, categories }) => ({
						type,
						products,
						species,
						categories
					})),
					note:
						[r.note, r.unknown.length ? `? ${r.unknown.join(' ')}` : undefined]
							.filter(Boolean)
							.join(' · ') || undefined
				});
			} else {
				r.drafts.forEach((d, i) => {
					bundle.activities.push({
						key: i ? `${source.key}#${i}` : source.key,
						text,
						anchor: source.anchor,
						type: d.type,
						dateText: e.date!.approximate ? dateText : dateText,
						dateFrom: chosen.from,
						dateTo: chosen.to,
						note: r.note,
						targets: [
							...d.species.map((name) => ({ type: 'species' as const, name })),
							...d.categories.map((key) => ({ type: 'category' as const, key }))
						],
						products: d.products.map((name) => ({ name, dose: d.doses[name] }))
					});
					for (const s of d.species) ensureSpecies(s);
				});
			}
			if (chosen) previous = { from: chosen.from, to: chosen.to };
		}

		for (const { line, path: p } of orderRows) orderRow(line, p, year);
	}

	function plantingRecords(
		source: Source,
		dateText: string,
		date: DateChoice,
		approximate: boolean,
		items: PlantingItem[],
		note?: string
	) {
		const targets: { type: 'plant'; key: string }[] = [];
		const speciesTargets = new Set<string>();
		items.forEach((it, i) => {
			ensureSpecies(it.species);
			if (it.vegetable) {
				speciesTargets.add(it.species);
				return;
			}
			if (it.variety) ensureVariety(it.species, it.variety);
			if (it.location) ensureLocation(it.location);
			const rec: PlantRec = {
				key: `${source.key}#p${i}`,
				text: source.text,
				anchor: source.anchor,
				species: it.species,
				variety: it.variety,
				quantity: it.quantity,
				location: it.location ? capitalize(it.location) : undefined,
				label: it.label,
				plantedText: dateLabel(date, approximate),
				plantedFrom: date.from,
				plantedTo: date.to,
				notes: note
			};
			bundle.plants.push(rec);
			targets.push({ type: 'plant', key: rec.key });
		});
		bundle.activities.push({
			...source,
			type: 'plant',
			dateText,
			dateFrom: date.from,
			dateTo: date.to,
			note,
			targets: [
				...targets,
				...[...speciesTargets].map((name) => ({ type: 'species' as const, name }))
			],
			products: []
		});
	}

	// ---- Plants named elsewhere (order rows, lists of where things grow)

	function candidatesFor(species: string | undefined, variety: string | undefined, year?: number) {
		if (!species) return [];
		return bundle.plants
			.filter((p) => p.species === species)
			.map((p) => {
				const same = variety && p.variety ? sameVariety(variety, p.variety) : false;
				if (variety && p.variety && !same) return null;
				const sameYear = year !== undefined && p.plantedFrom?.startsWith(String(year));
				// Same variety: 2; plant without a variety (it may be this one): 1; then +1 for the same year.
				return { p, score: (same ? 2 : 1) + (sameYear ? 1 : 0) };
			})
			.filter((x): x is { p: PlantRec; score: number } => !!x)
			.sort((a, b) => b.score - a.score);
	}

	function attach(
		source: Source,
		title: string,
		species: string | undefined,
		variety: string | undefined,
		fields: PlantDetails,
		year?: number
	) {
		const found = candidatesFor(species, variety, year);
		const top = found[0];
		const clear = top && top.score >= 2 && (found.length === 1 || found[1].score < top.score);
		if (clear) {
			if (fields.location) ensureLocation(fields.location);
			bundle.plantUpdates.push({
				...source,
				plantKey: top.p.key,
				fields: { ...fields, ...(variety && !top.p.variety ? { variety } : {}) }
			});
			return;
		}
		review(source, found.length ? 'which_plant' : 'no_plant', {
			kind: 'match',
			title,
			species,
			variety,
			fields,
			candidates: found.map((f) => f.p.key)
		});
	}

	function orderRow(line: DocLine, path: string[], year: number) {
		const cells = line.text
			.replace(/^\s*\||\|\s*$/g, '')
			.split('|')
			.map((c) => c.trim());
		const link = line.text.match(/\[([^\]]+)\]\(([^)\s]+)\)/);
		if (!link) return;
		const title = link[1].trim();
		const url = link[2];
		const ref = cells[0]?.replace(/^\\?#/, '#') || undefined;
		const priceCell = cells.find((c) => /\d[.,]\d+\s*(лв|€|eur|bgn)/i.test(c) && !/\*\*/.test(c));
		const priceText = priceCell?.match(/\d+(?:[.,]\d+)?/)?.[0];
		const price = priceText ? Number(priceText.replace(',', '.')) : undefined;
		const currency = priceCell ? (/лв|bgn/i.test(priceCell) ? 'BGN' : 'EUR') : undefined;
		const qty = cells.map((c) => c.match(/^(\d+)\s*(?:pcs|бр)/i)).find(Boolean);
		const main = title.split(/\s+-\s+|,/)[0];
		const words = splitWords(main);
		const tokens = tokenize(main);
		const sp = tokens.find((t) => t.kind === 'species') as (Token & { name: string }) | undefined;
		const variety = varietyName(
			tokens.filter((t) => t.kind === 'unknown').map((t) => words.slice(t.start, t.end).join(' '))
		);
		if (sp && variety) ensureVariety(sp.name, variety, { links: url });
		let host: string | undefined;
		try {
			host = new URL(url).hostname.replace(/^www\./, '');
		} catch {
			host = undefined;
		}
		const fields: PlantDetails = {
			source: host,
			price: Number.isFinite(price) ? price : undefined,
			currency,
			orderRef: ref && ref !== '#' ? ref : undefined,
			link: url
		};
		attach(
			src(path, line.text),
			qty ? `${title} × ${qty[1]}` : title,
			sp?.name,
			variety,
			fields,
			year
		);
	}

	// ---- Sections

	/** Species and categories a note is about: from its title and its short "X:" lines. */
	function linksOf(section: Section, extraTitle = '') {
		const species = new Set<string>();
		const categories = new Set<Category>();
		const scan = (text: string) => {
			for (const t of tokenize(text)) {
				if (t.kind === 'species') species.add(t.name);
				else if (t.kind === 'category') t.keys.forEach((k) => categories.add(k));
			}
		};
		scan(`${section.path[section.path.length - 1]} ${extraTitle}`);
		for (const { line } of flatten(section)) {
			const head = line.text.replace(/^[-*]\s*/, '').match(/^([^:]{2,30}):/);
			if (head && head[1].split(/\s+/).length <= 3) scan(head[1]);
			else if (line.text.split(/\s+/).length <= 2) scan(line.text);
		}
		return { species: [...species], categories: [...categories] };
	}

	/** Long headings ("Ето подробен годишен цикъл ... (тъй като ...)") make poor titles. */
	const shortTitle = (title: string) => {
		if (title.length <= 70) return title;
		const cut = title.split(/\s*[(,]/)[0];
		return cut.length <= 70 ? cut : `${cut.slice(0, 69).trimEnd()}…`;
	};

	function note(
		section: Section,
		title: string,
		opts: { skip?: (s: Section) => boolean; tags?: string; species?: string[] } = {}
	) {
		const body = sectionMarkdown(section, opts.skip);
		if (!body) return;
		const links = linksOf(section);
		const species = [...new Set([...links.species, ...(opts.species ?? [])])];
		for (const s of species) ensureSpecies(s);
		bundle.notes.push({
			key: hashKey('note', section.path.join('/')),
			text: section.path.join(' › '),
			anchor: docUrl,
			title: title.split(' › ').map(shortTitle).join(' › '),
			body,
			tags: opts.tags,
			species,
			categories: links.categories
		});
	}

	/** One note for the section's own text, one for each sub-section (with everything below it). */
	function notesFor(
		section: Section,
		opts: { tags?: string; species?: string[]; skip?: (s: Section) => boolean } = {}
	) {
		const top = section.path[0];
		if (section.lines.length) {
			const own: Section = { ...section, children: [] };
			note(own, section.path[section.path.length - 1], opts);
		}
		for (const child of section.children) {
			if (opts.skip?.(child)) continue;
			note(child, `${top} › ${child.path[child.path.length - 1]}`, opts);
		}
	}

	const RIPENS =
		/^(?:\*\*)?(?:зрее|узряване|узрява|време за добив|плододаване)(?:\*\*)?\s*:?\s*(?:\*\*)?\s*:?\s*(?:около\s+)?(.{3,60}?)\.?$/iu;

	function ripeningOf(section: Section): string | undefined {
		for (const { line } of flatten(section)) {
			const m = line.text.replace(/\*\*/g, '').match(RIPENS);
			if (m) return m[1].trim();
		}
		return undefined;
	}

	function ripeningSection(section: Section) {
		let current: string | undefined;
		for (const line of flatten(section).map((x) => x.line)) {
			const m = line.text.match(/^([^:]+):\s*(.*)$/);
			if (!m) continue;
			const sp = findSpecies(m[1].trim());
			if (sp && !m[2]) {
				current = sp.name;
				ensureSpecies(current);
				continue;
			}
			if (!current) {
				review(src(section.path, line.text), 'not_understood', {
					kind: 'text',
					title: section.path[0],
					body: line.text,
					species: [],
					categories: []
				});
				continue;
			}
			ensureVariety(current, varietyName(splitWords(m[1])) ?? m[1].trim(), {
				ripening: m[2].trim() || undefined
			});
		}
	}

	/** "### Американска боровинка Чандлър /Vaccinium corymbosum Chandler/" */
	function varietyHeading(title: string, speciesName: string) {
		const m = title.match(/^(.*?)\s*\/\s*([^/]+?)\s*\/?\s*$/);
		const name = (m ? m[1] : title).trim();
		const latin = m?.[2].trim();
		const words = splitWords(name);
		const tokens = tokenize(name);
		const unknown = tokens
			.filter((t) => t.kind === 'unknown')
			.map((t) => words.slice(t.start, t.end).join(' '));
		const hasSpecies = tokens.some((t) => t.kind === 'species' && t.name === speciesName);
		return { variety: varietyName(unknown), latin, hasSpecies };
	}

	function speciesTips(section: Section) {
		for (const child of section.children) {
			const title = child.path[child.path.length - 1];
			const sp = tokenize(title).find((t) => t.kind === 'species') as
				(Token & { name: string }) | undefined;
			const isVariety = (s: Section) => {
				if (!sp) return false;
				const v = varietyHeading(s.path[s.path.length - 1], sp.name);
				return v.hasSpecies && !!v.variety;
			};
			if (sp) {
				ensureSpecies(sp.name);
				for (const sub of child.children) {
					const v = varietyHeading(sub.path[sub.path.length - 1], sp.name);
					if (!v.hasSpecies) continue;
					if (v.variety) {
						ensureVariety(sp.name, v.variety, {
							traits: sectionMarkdown(sub),
							ripening: ripeningOf(sub)
						});
					} else if (v.latin) {
						ensureSpecies(sp.name, { latinName: v.latin });
					}
				}
				inlineVarieties(child, sp.name);
				plantingMentions(child, sp.name);
				rowList(child, sp.name);
			}
			note(child, title, { skip: isVariety, tags: fold(section.path[0]) });
		}
		if (section.lines.length) note({ ...section, children: [] }, section.path[0]);
	}

	/** "АСПАРУХ" on a line of its own, followed by "Зрее: 10-20 септември". */
	function inlineVarieties(section: Section, speciesName: string) {
		let current: string | undefined;
		for (const line of section.lines) {
			const t = line.text.replace(/\*\*/g, '').trim();
			if (/^[\p{Lu}\s]{4,30}$/u.test(t) && t.split(/\s+/).length <= 3) {
				current = varietyName(splitWords(t));
				if (current) ensureVariety(speciesName, current);
				continue;
			}
			const m = current && t.match(RIPENS);
			if (m && current) ensureVariety(speciesName, current, { ripening: m[1].trim() });
		}
	}

	/** "Засадена е есента на 2020 г." in a species section: a plant to confirm. */
	function plantingMentions(section: Section, speciesName: string) {
		section.lines.forEach((line, i) => {
			if (!/засаден[аои]?\s+е\b|засадих/i.test(line.text)) return;
			const around = `${section.lines[i - 1]?.text ?? ''} ${line.text}`;
			const v = around.match(/сорт\s+([\p{L}-]+)/u);
			const when = line.text.match(/(?:(есента|пролетта|лятото|зимата)\s+на\s+)?(\d{4})/u);
			const dateText = when ? when[0] : '';
			const range = dateText ? parseApproxDate(dateText) : null;
			review(src(section.path, line.text), 'plant_in_text', {
				kind: 'planting',
				dateText,
				dates: range ? [range] : [],
				type: 'plant',
				plants: [{ species: speciesName, variety: v ? capitalize(v[1]) : undefined, quantity: 1 }],
				note: line.text
			});
		});
	}

	/** "от ляво надясно" + "1. bluecrop (3)": where each plant stands in a row. */
	function rowList(section: Section, speciesName: string) {
		const lines = section.lines;
		const start = lines.findIndex(
			(l) => /от\s+ляво\s+надясно|отляво\s+надясно/i.test(l.text) && !l.bullet
		);
		if (start < 0) return;
		for (const line of lines.slice(start + 1)) {
			if (!line.bullet) break;
			const m = line.text.match(/^(\d+)\.\s*(.+?)\s*(?:\((\d+)\))?\s*$/);
			if (!m) continue;
			const variety = varietyName(splitWords(m[2]));
			attach(
				src(section.path, line.text),
				`${capitalize(m[2])}${m[3] ? ` × ${m[3]}` : ''}`,
				speciesName,
				variety,
				{
					location: `${speciesName}: ред от ляво надясно, № ${m[1]}`
				}
			);
		}
	}

	function grapes(section: Section) {
		const speciesName = 'Грозде';
		ensureSpecies(speciesName);
		const all = [section, ...section.children];
		for (const s of all) {
			// "- До вратата: мискет 2022"
			for (const line of s.lines) {
				if (!line.bullet) continue;
				const text = itemText(line.text);
				const m = text.match(/^(?:([^:]{2,40}):\s*)?(.*?)\s*(\d{4})?\s*$/);
				if (!m) continue;
				const where = m[1]?.trim();
				const words = splitWords(m[2]);
				const vague = words.some((w) => VAGUE.test(w));
				const variety = vague ? undefined : varietyName(words);
				const year = m[3] ? +m[3] : undefined;
				const source = src(s.path, line.text);
				if (!where) {
					if (!candidatesFor(speciesName, variety, year).length)
						review(source, 'no_plant', {
							kind: 'match',
							title: text,
							species: speciesName,
							variety,
							fields: {},
							candidates: []
						});
					continue;
				}
				if (vague) {
					review(source, 'which_plant', {
						kind: 'match',
						title: text,
						species: speciesName,
						variety,
						fields: { location: capitalize(where) },
						candidates: candidatesFor(speciesName, undefined, year).map((c) => c.p.key)
					});
					continue;
				}
				attach(source, text, speciesName, variety, { location: capitalize(where) }, year);
			}
		}
		for (const child of section.children) {
			const sorts = child.children.find((c) => fold(c.path[c.path.length - 1]) === 'сортове');
			for (const sub of child.children) {
				if (sub === sorts) {
					sortList(sub, speciesName);
					for (const v of sub.children) {
						const name = varietyName(splitWords(v.path[v.path.length - 1]));
						if (name)
							ensureVariety(speciesName, name, {
								traits: sectionMarkdown(v),
								ripening: ripeningOf(v)
							});
					}
					continue;
				}
				note(sub, `${section.path[0]} › ${sub.path[sub.path.length - 1]}`, {
					species: [speciesName],
					tags: 'грозде'
				});
			}
		}
	}

	/** "Молдова" + "комплексно устойчив ...", or "Русенски мискет, червен десертен сорт грозде". */
	function sortList(section: Section, speciesName: string) {
		let current: VarietyRec | undefined;
		for (const line of section.lines) {
			const [head, ...restParts] = line.text.split(',');
			const rest = restParts.join(',').trim();
			const startsUpper = /^\p{Lu}/u.test(line.text);
			if (startsUpper && head.split(/\s+/).length <= 3) {
				current = ensureVariety(speciesName, varietyName(splitWords(head))!, {
					traits: rest || undefined
				});
			} else if (current) {
				current.traits = current.traits ? `${current.traits}\n\n${line.text}` : line.text;
			}
		}
	}

	function fertilizerLists(section: Section) {
		for (const { line } of flatten(section)) {
			const names = line.text.split(/\s*,\s*/).filter(Boolean);
			const found = names.map((n) => findProduct(n));
			if (names.length && found.every(Boolean))
				names.forEach((n, i) => ensureProduct(found[i]!.name, found[i]!.kind, { alias: n }));
		}
	}

	// ---- Run

	const groupLines = productGroups(flatten(root));
	for (const top of root.children) {
		const title = top.path[0];
		const t = fold(title);
		if (t === 'градина' && !top.lines.length) continue;
		if (/^\d{4}$/.test(t)) logYear(top, +t, groupLines);
		else if (t === 'зреене') ripeningSection(top);
		else if (t === 'капково') bundle.skipped.push(title);
		else if (t === 'съвети по видове') speciesTips(top);
		else if (t === 'грозде') grapes(top);
		else {
			if (t === 'торове') fertilizerLists(top);
			notesFor(top, { tags: t });
		}
	}
	return bundle;
}
