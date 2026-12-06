import { error, fail, redirect } from '@sveltejs/kit';
import { and, asc, count, eq } from 'drizzle-orm';
import { m } from '#lib/paraglide/messages.js';
import { renderMarkdown } from '#lib/markdown.ts';
import { location, plant, species, variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { notesFor } from '#lib/server/notes.ts';
import { aliasesText, deleteAliases } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const row =
		id &&
		(await db
			.select({
				variety,
				species: { id: species.id, name: species.name, category: species.category }
			})
			.from(variety)
			.innerJoin(species, eq(variety.speciesId, species.id))
			.where(eq(variety.id, id))
			.get());
	if (!id || !row) error(404);

	const [plants, notes, aliases] = await Promise.all([
		db
			.select({
				id: plant.id,
				label: plant.label,
				quantity: plant.quantity,
				locationName: location.name,
				plantedText: plant.plantedText
			})
			.from(plant)
			.leftJoin(location, eq(plant.locationId, location.id))
			.where(and(eq(plant.varietyId, id), eq(plant.status, 'active')))
			.orderBy(asc(plant.id)),
		notesFor(db, [
			{ type: 'variety', id },
			{ type: 'species', id: row.species.id },
			{ type: 'category', key: row.species.category }
		]),
		aliasesText(db, 'variety', id)
	]);
	return {
		variety: row.variety,
		species: row.species,
		traitsHtml: row.variety.traits ? renderMarkdown(row.variety.traits) : '',
		links: row.variety.links?.split('\n').filter(Boolean) ?? [],
		plants,
		notes,
		aliases
	};
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		const v = await db.select().from(variety).where(eq(variety.id, id)).get();
		if (!v) error(404);
		const used = (await db.select({ n: count() }).from(plant).where(eq(plant.varietyId, id)).get())
			?.n;
		if (used) {
			return fail(409, {
				deleteError: m.delete_blocked({ count: used, what: m.count_plants().toLowerCase() })
			});
		}
		await deleteAliases(db, 'variety', id);
		await db.delete(variety).where(eq(variety.id, id));
		redirect(303, `/species/${v.speciesId}`);
	}
};
