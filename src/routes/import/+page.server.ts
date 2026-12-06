import { asc, desc, eq, ne } from 'drizzle-orm';
import { reviewItem } from '#lib/server/db/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => {
	const decided = url.searchParams.get('show') === 'decided';
	const columns = {
		id: reviewItem.id,
		kind: reviewItem.kind,
		reason: reviewItem.reason,
		sourceText: reviewItem.sourceText,
		status: reviewItem.status
	};
	const [open, done] = await Promise.all([
		db
			.select(columns)
			.from(reviewItem)
			.where(eq(reviewItem.status, 'open'))
			.orderBy(asc(reviewItem.id)),
		db
			.select(columns)
			.from(reviewItem)
			.where(ne(reviewItem.status, 'open'))
			.orderBy(desc(reviewItem.decidedAt), desc(reviewItem.id))
	]);
	return { decided, open, done };
};
