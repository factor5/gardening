import { asc } from 'drizzle-orm';
import { product } from '#lib/server/db/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { db } }) => ({
	products: await db
		.select({
			id: product.id,
			name: product.name,
			kind: product.kind,
			targets: product.targets,
			detailsUrl: product.detailsUrl
		})
		.from(product)
		.orderBy(asc(product.name))
});
