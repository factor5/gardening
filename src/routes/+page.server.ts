import { count, eq } from 'drizzle-orm';
import {
	activity,
	location,
	note,
	plant,
	product,
	reviewItem,
	species,
	variety
} from '#lib/server/db/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { db } }) => {
	const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
	const [s, v, p, l, pr, no, a, r] = await Promise.all([
		n(db.select({ n: count() }).from(species)),
		n(db.select({ n: count() }).from(variety)),
		n(db.select({ n: count() }).from(plant).where(eq(plant.status, 'active'))),
		n(db.select({ n: count() }).from(location)),
		n(db.select({ n: count() }).from(product)),
		n(db.select({ n: count() }).from(note)),
		n(db.select({ n: count() }).from(activity)),
		n(db.select({ n: count() }).from(reviewItem).where(eq(reviewItem.status, 'open')))
	]);
	return {
		counts: {
			species: s,
			varieties: v,
			plants: p,
			locations: l,
			products: pr,
			notes: no,
			activities: a,
			review: r
		}
	};
};
