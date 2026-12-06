import { error, fail, redirect } from '@sveltejs/kit';
import { and, asc, count, eq } from 'drizzle-orm';
import { m } from '#lib/paraglide/messages.js';
import { location, plant, species, variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { locationTree } from '#lib/server/locations.ts';
import { pathOf } from '#lib/tree.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const l = id && (await db.select().from(location).where(eq(location.id, id)).get());
	if (!id || !l) error(404);

	const [tree, plants] = await Promise.all([
		locationTree(db),
		db
			.select({
				id: plant.id,
				label: plant.label,
				quantity: plant.quantity,
				speciesName: species.name,
				varietyName: variety.name
			})
			.from(plant)
			.innerJoin(species, eq(plant.speciesId, species.id))
			.leftJoin(variety, eq(plant.varietyId, variety.id))
			.where(and(eq(plant.locationId, id), eq(plant.status, 'active')))
			.orderBy(asc(species.name), asc(variety.name))
	]);
	return {
		location: l,
		path: l.parentId ? pathOf(tree, l.parentId) : null,
		children: tree.filter((n) => n.parentId === id),
		plants
	};
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		const [children, plants] = await Promise.all([
			db.select({ n: count() }).from(location).where(eq(location.parentId, id)).get(),
			db.select({ n: count() }).from(plant).where(eq(plant.locationId, id)).get()
		]);
		const used = (children?.n ?? 0) + (plants?.n ?? 0);
		if (used) {
			return fail(409, {
				deleteError: m.delete_blocked({
					count: used,
					what: `${m.location_children()}, ${m.count_plants()}`.toLowerCase()
				})
			});
		}
		await db.delete(location).where(eq(location.id, id));
		redirect(303, '/locations');
	}
};
