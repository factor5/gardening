import { error, fail, redirect } from '@sveltejs/kit';
import { count, eq } from 'drizzle-orm';
import { m } from '#lib/paraglide/messages.js';
import { activityProduct, product } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { notesFor } from '#lib/server/notes.ts';
import { aliasesText, deleteAliases } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const p = id && (await db.select().from(product).where(eq(product.id, id)).get());
	if (!id || !p) error(404);
	const [notes, aliases, uses] = await Promise.all([
		notesFor(db, [{ type: 'product', id }]),
		aliasesText(db, 'product', id),
		db.select({ n: count() }).from(activityProduct).where(eq(activityProduct.productId, id)).get()
	]);
	return { product: p, notes, aliases, uses: uses?.n ?? 0 };
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		const used = (
			await db
				.select({ n: count() })
				.from(activityProduct)
				.where(eq(activityProduct.productId, id))
				.get()
		)?.n;
		if (used) {
			return fail(409, {
				deleteError: m.delete_blocked({ count: used, what: m.count_activities().toLowerCase() })
			});
		}
		await deleteAliases(db, 'product', id);
		await db.delete(product).where(eq(product.id, id));
		redirect(303, '/products');
	}
};
