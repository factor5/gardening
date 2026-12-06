import { redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import type { Db } from './db/index.ts';
import { species, variety } from './db/schema.ts';
import { FormReader, isUniqueViolation } from './forms.ts';
import { lines, now, saveAliases } from './repo.ts';

export const speciesOptions = (db: Db) =>
	db.select({ id: species.id, name: species.name }).from(species).orderBy(asc(species.name));

export async function saveVariety(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const record = {
		speciesId: f.id('speciesId', { required: true }) ?? 0,
		name: f.requiredText('name', { max: 200 }),
		ripening: f.text('ripening', { max: 200 }),
		traits: f.text('traits'),
		links: lines(f.text('links')).join('\n') || null
	};
	const aliases = f.text('aliases');
	if (!f.ok) return f.failure();

	let savedId = id;
	try {
		if (id) {
			await db
				.update(variety)
				.set({ ...record, updatedAt: now })
				.where(eq(variety.id, id));
		} else {
			const [row] = await db.insert(variety).values(record).returning({ id: variety.id });
			savedId = row.id;
		}
	} catch (err) {
		if (!isUniqueViolation(err)) throw err;
		f.errors.name = 'duplicate';
		return f.failure();
	}
	await saveAliases(db, 'variety', savedId!, aliases);
	redirect(303, `/varieties/${savedId}`);
}
