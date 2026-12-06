import { count, eq } from 'drizzle-orm';
import { plant } from '#lib/server/db/schema.ts';
import { locationTree } from '#lib/server/locations.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { db } }) => {
	const [tree, counts] = await Promise.all([
		locationTree(db),
		db
			.select({ locationId: plant.locationId, n: count() })
			.from(plant)
			.where(eq(plant.status, 'active'))
			.groupBy(plant.locationId)
	]);
	const byLocation = new Map(counts.map((c) => [c.locationId, c.n]));
	return { locations: tree.map((l) => ({ ...l, plants: byLocation.get(l.id) ?? 0 })) };
};
