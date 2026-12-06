import { count, eq } from 'drizzle-orm';
import { reviewItem } from '#lib/server/db/schema.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const [row] = await locals.db
		.select({ n: count() })
		.from(reviewItem)
		.where(eq(reviewItem.status, 'open'));
	return {
		theme: locals.theme,
		userEmail: locals.userEmail,
		/** Shown as a badge on the Import link while lines wait for review. */
		openReviews: row?.n ?? 0
	};
};
