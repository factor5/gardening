/**
 * The import review list (D1): lines the import could not place with
 * confidence. Accepting a line creates its records with the line's source
 * key, so a later import run does not create them again.
 */
import { error, fail, redirect } from '@sveltejs/kit';
import { and, asc, eq, gt, inArray, sql } from 'drizzle-orm';
import { parseApproxDate, type DateRange } from '#lib/dates.ts';
import { dateLabel } from '#lib/import/logdates.ts';
import type { Category, PlantDetails, Proposal } from '#lib/import/types.ts';
import { speciesEntry } from '#lib/import/vocab.ts';
import type { Db } from './db/index.ts';
import {
	activity,
	activityProduct,
	activityTarget,
	activityTypes,
	location,
	note,
	noteLink,
	plant,
	product,
	reviewItem,
	species,
	speciesCategories,
	variety
} from './db/schema.ts';
import { FormReader } from './forms.ts';
import { now } from './repo.ts';

export const reviewStatuses = ['open', 'accepted', 'edited', 'rejected'] as const;
type ReviewRow = typeof reviewItem.$inferSelect;

export function proposalOf(item: ReviewRow): Proposal | null {
	try {
		const p = JSON.parse(item.proposal ?? 'null') as Proposal | null;
		return p && p.kind === item.kind ? p : null;
	} catch {
		return null;
	}
}

export async function loadItem(db: Db, id: number) {
	const item = await db.select().from(reviewItem).where(eq(reviewItem.id, id)).get();
	if (!item) error(404);
	const proposal = proposalOf(item);
	const [speciesRows, productRows, locationRows, plantRows, next] = await Promise.all([
		db.select({ id: species.id, name: species.name }).from(species).orderBy(asc(species.name)),
		db.select({ name: product.name }).from(product).orderBy(asc(product.name)),
		db.select({ name: location.name }).from(location).orderBy(asc(location.name)),
		db
			.select({
				id: plant.id,
				sourceKey: plant.sourceKey,
				species: species.name,
				variety: variety.name,
				label: plant.label,
				plantedText: plant.plantedText,
				quantity: plant.quantity
			})
			.from(plant)
			.innerJoin(species, eq(plant.speciesId, species.id))
			.leftJoin(variety, eq(plant.varietyId, variety.id))
			.orderBy(asc(species.name), asc(variety.name), asc(plant.id)),
		nextOpen(db, id)
	]);
	return {
		item,
		proposal,
		options: {
			species: speciesRows,
			products: productRows.map((p) => p.name),
			locations: locationRows.map((l) => l.name),
			plants: plantRows
		},
		next
	};
}

async function nextOpen(db: Db, after: number) {
	const row =
		(await db
			.select({ id: reviewItem.id })
			.from(reviewItem)
			.where(and(eq(reviewItem.status, 'open'), gt(reviewItem.id, after)))
			.orderBy(asc(reviewItem.id))
			.get()) ??
		(await db
			.select({ id: reviewItem.id })
			.from(reviewItem)
			.where(eq(reviewItem.status, 'open'))
			.orderBy(asc(reviewItem.id))
			.get());
	return row && row.id !== after ? row.id : null;
}

async function done(db: Db, item: ReviewRow, status: 'accepted' | 'rejected') {
	await db
		.update(reviewItem)
		.set({ status, decidedAt: now, updatedAt: now })
		.where(eq(reviewItem.id, item.id));
	const next = await nextOpen(db, item.id);
	redirect(303, next ? `/import/${next}` : '/import');
}

export async function rejectItem(db: Db, id: number) {
	const item = await db.select().from(reviewItem).where(eq(reviewItem.id, id)).get();
	if (!item) error(404);
	if (item.status !== 'open') return fail(409, { message: 'decided' });
	return done(db, item, 'rejected');
}

// ---- Finding or creating what a decision refers to

async function speciesId(db: Db, name: string): Promise<number> {
	const found = await db
		.select({ id: species.id })
		.from(species)
		.where(eq(species.name, name))
		.get();
	if (found) return found.id;
	const [row] = await db
		.insert(species)
		.values({ name, category: speciesEntry(name)?.category ?? 'other' })
		.returning({ id: species.id });
	return row.id;
}

async function varietyId(
	db: Db,
	speciesIdValue: number,
	name: string | null
): Promise<number | null> {
	if (!name) return null;
	const found = await db
		.select({ id: variety.id })
		.from(variety)
		.where(and(eq(variety.speciesId, speciesIdValue), sql`lower(${variety.name}) = lower(${name})`))
		.get();
	if (found) return found.id;
	const [row] = await db
		.insert(variety)
		.values({ speciesId: speciesIdValue, name })
		.returning({ id: variety.id });
	return row.id;
}

async function locationId(db: Db, name: string | null): Promise<number | null> {
	if (!name) return null;
	const found = await db
		.select({ id: location.id })
		.from(location)
		.where(sql`lower(${location.name}) = lower(${name})`)
		.get();
	if (found) return found.id;
	const [row] = await db.insert(location).values({ name }).returning({ id: location.id });
	return row.id;
}

async function productIds(db: Db, names: string[]): Promise<number[]> {
	const ids: number[] = [];
	for (const name of names) {
		const found = await db
			.select({ id: product.id })
			.from(product)
			.where(sql`lower(${product.name}) = lower(${name})`)
			.get();
		if (found) ids.push(found.id);
		else {
			const [row] = await db.insert(product).values({ name }).returning({ id: product.id });
			ids.push(row.id);
		}
	}
	return [...new Set(ids)];
}

const list = (text: string | null) => [
	...new Set(
		(text ?? '')
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean)
	)
];

// ---- Reading the decision form

/** The chosen date: one of the proposal's readings, or one typed in. */
function readDate(f: FormReader, data: FormData, choices: DateRange[]): DateRange | null {
	const pick = data.get('date');
	if (pick !== null && pick !== 'custom') {
		const choice = choices[Number(pick)];
		if (choice) return choice;
	}
	const typed = f.text('dateCustom', { max: 100 });
	const range = typed ? parseApproxDate(typed) : null;
	if (!range) f.errors.dateCustom = typed ? 'invalid' : 'required';
	return range;
}

function categoriesOf(data: FormData, name: string): Category[] {
	return data
		.getAll(name)
		.map(String)
		.filter((c): c is Category => (speciesCategories as readonly string[]).includes(c));
}

/** Names that must be existing species; unknown ones are an error on the field. */
async function knownSpecies(db: Db, f: FormReader, field: string, names: string[]) {
	if (!names.length) return [];
	const rows = await db
		.select({ id: species.id, name: species.name })
		.from(species)
		.where(inArray(species.name, names));
	if (rows.length !== names.length) f.errors[field] = 'invalid';
	return rows.map((r) => r.id);
}

const provenance = (item: ReviewRow, suffix = '') => ({
	sourceKey: `${item.sourceKey}${suffix}`,
	sourceText: item.sourceText,
	docAnchor: item.docAnchor
});

export async function acceptItem(db: Db, id: number, data: FormData) {
	const item = await db.select().from(reviewItem).where(eq(reviewItem.id, id)).get();
	if (!item) error(404);
	if (item.status !== 'open') return fail(409, { message: 'decided' });
	const proposal = proposalOf(item);
	if (!proposal) error(400, 'This review item has no readable proposal.');
	const f = new FormReader(data);

	if (proposal.kind === 'activity') {
		const date = readDate(f, data, proposal.dates);
		const count = Math.min(Number(data.get('count')) || 0, 10);
		const drafts = [];
		for (let i = 0; i < count; i++) {
			if (data.get(`a${i}_include`) !== 'on') continue;
			const speciesNames = list(f.text(`a${i}_species`));
			drafts.push({
				type: f.choice(`a${i}_type`, activityTypes, 'other'),
				products: list(f.text(`a${i}_products`)),
				dose: f.text(`a${i}_dose`, { max: 200 }),
				speciesIds: await knownSpecies(db, f, `a${i}_species`, speciesNames),
				categories: categoriesOf(data, `a${i}_category`)
			});
		}
		if (!drafts.length) f.errors.count = 'required';
		const noteText = f.text('note', { max: 2000 });
		if (!f.ok || !date) return f.failure();
		for (const [i, d] of drafts.entries()) {
			const [row] = await db
				.insert(activity)
				.values({
					type: d.type,
					dateText: f.text('dateText') ?? proposal.dateText,
					dateFrom: date.from,
					dateTo: date.to,
					note: noteText,
					...provenance(item, i ? `#${i}` : '')
				})
				.returning({ id: activity.id });
			const pids = await productIds(db, d.products);
			if (pids.length)
				await db
					.insert(activityProduct)
					.values(pids.map((productId) => ({ activityId: row.id, productId, dose: d.dose })));
			const targets = [
				...d.speciesIds.map((targetId) => ({
					activityId: row.id,
					targetType: 'species' as const,
					targetId,
					targetKey: ''
				})),
				...d.categories.map((targetKey) => ({
					activityId: row.id,
					targetType: 'category' as const,
					targetId: 0,
					targetKey
				}))
			];
			if (targets.length) await db.insert(activityTarget).values(targets);
		}
		return done(db, item, 'accepted');
	}

	if (proposal.kind === 'planting') {
		const date = readDate(f, data, proposal.dates);
		const count = Math.min(Number(data.get('count')) || 0, 50);
		const rows = [];
		for (let i = 0; i < count; i++) {
			if (data.get(`p${i}_include`) !== 'on') continue;
			rows.push({
				species: f.requiredText(`p${i}_species`, { max: 100 }),
				variety: f.text(`p${i}_variety`, { max: 100 }),
				quantity: f.integer(`p${i}_quantity`, { min: 1 }) ?? 1,
				location: f.text(`p${i}_location`, { max: 200 }),
				label: f.text(`p${i}_label`, { max: 200 })
			});
		}
		if (!rows.length) f.errors.count = 'required';
		const noteText = f.text('note', { max: 2000 });
		const dateText = f.text('dateText', { max: 100 }) ?? proposal.dateText;
		if (!f.ok || !date) return f.failure();

		const plantTargets: number[] = [];
		const speciesTargets: number[] = [];
		const plantedText = f.text('dateCustom', { max: 100 }) ?? dateLabel(date);
		for (const [i, r] of rows.entries()) {
			const sid = await speciesId(db, r.species);
			const vegetable = speciesEntry(r.species)?.category === 'vegetable';
			if (vegetable || proposal.type === 'transplant') {
				speciesTargets.push(sid);
				continue;
			}
			const [p] = await db
				.insert(plant)
				.values({
					speciesId: sid,
					varietyId: await varietyId(db, sid, r.variety),
					quantity: r.quantity,
					locationId: await locationId(db, r.location),
					label: r.label,
					plantedText,
					plantedFrom: date.from,
					plantedTo: date.to,
					notes: noteText,
					...provenance(item, `#p${i}`)
				})
				.returning({ id: plant.id });
			plantTargets.push(p.id);
		}
		const [a] = await db
			.insert(activity)
			.values({
				type: proposal.type,
				dateText,
				dateFrom: date.from,
				dateTo: date.to,
				note: noteText,
				...provenance(item)
			})
			.returning({ id: activity.id });
		const targets = [
			...plantTargets.map((targetId) => ({
				activityId: a.id,
				targetType: 'plant' as const,
				targetId,
				targetKey: ''
			})),
			...[...new Set(speciesTargets)].map((targetId) => ({
				activityId: a.id,
				targetType: 'species' as const,
				targetId,
				targetKey: ''
			}))
		];
		if (targets.length) await db.insert(activityTarget).values(targets);
		return done(db, item, 'accepted');
	}

	if (proposal.kind === 'match') {
		const choice = f.requiredText('plant');
		const where = f.text('location', { max: 200 });
		const fields: PlantDetails = proposal.fields;
		if (!f.ok) return f.failure();
		const details = {
			source: fields.source ?? null,
			price: fields.price ?? null,
			currency: fields.currency ?? null,
			orderRef: fields.orderRef ?? null,
			link: fields.link ?? null
		};
		if (choice === 'new') {
			const speciesName = f.requiredText('species', { max: 100 });
			if (!f.ok) return f.failure();
			const sid = await speciesId(db, speciesName);
			await db.insert(plant).values({
				speciesId: sid,
				varietyId: await varietyId(db, sid, f.text('variety', { max: 100 })),
				quantity: f.integer('quantity', { min: 1 }) ?? 1,
				locationId: await locationId(db, where),
				...details,
				...provenance(item)
			});
			return done(db, item, 'accepted');
		}
		const pid = Number(choice);
		const target = Number.isInteger(pid)
			? await db.select().from(plant).where(eq(plant.id, pid)).get()
			: undefined;
		if (!target) {
			f.errors.plant = 'invalid';
			return f.failure();
		}
		// Fill what is still empty; a location the person confirmed replaces the old one.
		await db
			.update(plant)
			.set({
				source: target.source ?? details.source,
				price: target.price ?? details.price,
				currency: target.price === null ? details.currency : target.currency,
				orderRef: target.orderRef ?? details.orderRef,
				link: target.link ?? details.link,
				locationId: where ? await locationId(db, where) : target.locationId,
				varietyId:
					target.varietyId ?? (await varietyId(db, target.speciesId, proposal.variety ?? null)),
				updatedAt: now
			})
			.where(eq(plant.id, pid));
		return done(db, item, 'accepted');
	}

	// text: keep as a note
	const title = f.requiredText('title', { max: 300 });
	const body = f.text('body') ?? '';
	const speciesIds = await knownSpecies(db, f, 'species', list(f.text('species')));
	const categories = categoriesOf(data, 'category');
	if (!f.ok) return f.failure();
	const [n] = await db
		.insert(note)
		.values({ title, body, source: 'Google Doc', ...provenance(item) })
		.returning({ id: note.id });
	const links = [
		...speciesIds.map((targetId) => ({
			noteId: n.id,
			targetType: 'species' as const,
			targetId,
			targetKey: ''
		})),
		...categories.map((targetKey) => ({
			noteId: n.id,
			targetType: 'category' as const,
			targetId: 0,
			targetKey
		}))
	];
	if (links.length) await db.insert(noteLink).values(links);
	return done(db, item, 'accepted');
}
