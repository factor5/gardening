import { asc, count, eq } from 'drizzle-orm';
import { plant, species, variety } from '#lib/server/db/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { db } }) => {
	const [rows, varietyCounts, plantCounts] = await Promise.all([
		db.select().from(species).orderBy(asc(species.name)),
		db
			.select({ speciesId: variety.speciesId, n: count() })
			.from(variety)
			.groupBy(variety.speciesId),
		db
			.select({ speciesId: plant.speciesId, n: count() })
			.from(plant)
			.where(eq(plant.status, 'active'))
			.groupBy(plant.speciesId)
	]);
	const v = new Map(varietyCounts.map((r) => [r.speciesId, r.n]));
	const p = new Map(plantCounts.map((r) => [r.speciesId, r.n]));
	return {
		species: rows.map((s) => ({
			id: s.id,
			name: s.name,
			category: s.category,
			varieties: v.get(s.id) ?? 0,
			plants: p.get(s.id) ?? 0
		}))
	};
};
