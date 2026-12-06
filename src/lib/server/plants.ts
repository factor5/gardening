import { redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { parseApproxDate } from '#lib/dates.ts';
import type { Db } from './db/index.ts';
import { plant, plantStatuses, species, variety } from './db/schema.ts';
import { FormReader } from './forms.ts';
import { locationTree } from './locations.ts';
import { now } from './repo.ts';

export const currencies = ['EUR', 'BGN'] as const;

export async function plantFormOptions(db: Db) {
	const [speciesRows, varietyRows, locations] = await Promise.all([
		db.select({ id: species.id, name: species.name }).from(species).orderBy(asc(species.name)),
		db
			.select({ id: variety.id, name: variety.name, speciesId: variety.speciesId })
			.from(variety)
			.orderBy(asc(variety.name)),
		locationTree(db)
	]);
	return { species: speciesRows, varieties: varietyRows, locations };
}

export async function savePlant(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const plantedText = f.text('plantedText', { max: 100 });
	const planted = plantedText ? parseApproxDate(plantedText) : null;
	const status = f.choice('status', plantStatuses, 'active');
	const record = {
		speciesId: f.id('speciesId', { required: true }) ?? 0,
		varietyId: f.id('varietyId'),
		label: f.text('label', { max: 200 }),
		quantity: f.integer('quantity', { min: 1 }) ?? 1,
		locationId: f.id('locationId'),
		plantedText,
		plantedFrom: planted?.from ?? null,
		plantedTo: planted?.to ?? null,
		source: f.text('source', { max: 200 }),
		price: f.number('price', { min: 0 }),
		currency: f.choice('currency', currencies, 'EUR'),
		orderRef: f.text('orderRef', { max: 100 }),
		link: f.url('link'),
		rootstock: f.text('rootstock', { max: 100 }),
		notes: f.text('notes'),
		status,
		statusDate: status === 'active' ? null : f.text('statusDate', { max: 100 }),
		statusReason: status === 'active' ? null : f.text('statusReason', { max: 500 })
	};
	if (record.varietyId) {
		const v = await db
			.select({ speciesId: variety.speciesId })
			.from(variety)
			.where(eq(variety.id, record.varietyId))
			.get();
		if (!v || v.speciesId !== record.speciesId) f.errors.varietyId = 'invalid';
	}
	if (!f.ok) return f.failure();

	let savedId = id;
	if (id) {
		await db
			.update(plant)
			.set({ ...record, updatedAt: now })
			.where(eq(plant.id, id));
	} else {
		const [row] = await db.insert(plant).values(record).returning({ id: plant.id });
		savedId = row.id;
	}
	redirect(303, `/plants/${savedId}`);
}
