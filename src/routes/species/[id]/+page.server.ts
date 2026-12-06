import { error, fail, redirect } from '@sveltejs/kit';
import { and, asc, count, eq } from 'drizzle-orm';
import { m } from '#lib/paraglide/messages.js';
import { location, plant, species, variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { notesFor } from '#lib/server/notes.ts';
import { aliasesText, deleteAliases } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const s = id && (await db.select().from(species).where(eq(species.id, id)).get());
	if (!id || !s) error(404);

	const [varieties, plants, notes, aliases] = await Promise.all([
		db
			.select({ id: variety.id, name: variety.name, ripening: variety.ripening })
			.from(variety)
			.where(eq(variety.speciesId, id))
			.orderBy(asc(variety.name)),
		db
			.select({
				id: plant.id,
				label: plant.label,
				quantity: plant.quantity,
				varietyName: variety.name,
				locationName: location.name,
				plantedText: plant.plantedText
			})
			.from(plant)
			.leftJoin(variety, eq(plant.varietyId, variety.id))
			.leftJoin(location, eq(plant.locationId, location.id))
			.where(and(eq(plant.speciesId, id), eq(plant.status, 'active')))
			.orderBy(asc(variety.name), asc(plant.id)),
		notesFor(db, [
			{ type: 'species', id },
			{ type: 'category', key: s.category }
		]),
		aliasesText(db, 'species', id)
	]);
	return { species: s, varieties, plants, notes, aliases };
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		const [v, p] = await Promise.all([
			db.select({ n: count() }).from(variety).where(eq(variety.speciesId, id)).get(),
			db.select({ n: count() }).from(plant).where(eq(plant.speciesId, id)).get()
		]);
		const used = (v?.n ?? 0) + (p?.n ?? 0);
		if (used > 0) {
			return fail(409, {
				deleteError: m.delete_blocked({
					count: used,
					what: `${m.count_varieties()}, ${m.count_plants()}`.toLowerCase()
				})
			});
		}
		await deleteAliases(db, 'species', id);
		await db.delete(species).where(eq(species.id, id));
		redirect(303, '/species');
	}
};
