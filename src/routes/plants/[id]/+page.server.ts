import { error, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { activityTarget, plant, species, variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { locationTree } from '#lib/server/locations.ts';
import { notesFor } from '#lib/server/notes.ts';
import { pathOf } from '#lib/tree.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const row =
		id &&
		(await db
			.select({
				plant,
				species: { id: species.id, name: species.name, category: species.category },
				variety: { id: variety.id, name: variety.name, ripening: variety.ripening }
			})
			.from(plant)
			.innerJoin(species, eq(plant.speciesId, species.id))
			.leftJoin(variety, eq(plant.varietyId, variety.id))
			.where(eq(plant.id, id))
			.get());
	if (!id || !row) error(404);

	const [tree, notes] = await Promise.all([
		locationTree(db),
		notesFor(db, [
			...(row.variety ? [{ type: 'variety' as const, id: row.variety.id }] : []),
			{ type: 'species', id: row.species.id },
			{ type: 'category', key: row.species.category }
		])
	]);
	return {
		plant: row.plant,
		species: row.species,
		variety: row.variety,
		locationPath: row.plant.locationId ? pathOf(tree, row.plant.locationId) : null,
		notes
	};
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		await db.batch([
			db
				.delete(activityTarget)
				.where(and(eq(activityTarget.targetType, 'plant'), eq(activityTarget.targetId, id))),
			db.delete(plant).where(eq(plant.id, id))
		]);
		redirect(303, '/plants');
	}
};
