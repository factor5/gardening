import { redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { speciesCategories, species } from './db/schema.ts';
import type { Db } from './db/index.ts';
import { FormReader, isUniqueViolation } from './forms.ts';
import { now, saveAliases } from './repo.ts';

/** Shared by "new" and "edit": read, check and save a species form. */
export async function saveSpecies(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const record = {
		name: f.requiredText('name', { max: 200 }),
		category: f.choice('category', speciesCategories, 'other'),
		latinName: f.text('latinName', { max: 200 }),
		description: f.text('description')
	};
	const aliases = f.text('aliases');
	if (!f.ok) return f.failure();

	let savedId = id;
	try {
		if (id) {
			await db
				.update(species)
				.set({ ...record, updatedAt: now })
				.where(eq(species.id, id));
		} else {
			const [row] = await db.insert(species).values(record).returning({ id: species.id });
			savedId = row.id;
		}
	} catch (err) {
		if (!isUniqueViolation(err)) throw err;
		f.errors.name = 'duplicate';
		return f.failure();
	}
	await saveAliases(db, 'species', savedId!, aliases);
	redirect(303, `/species/${savedId}`);
}
