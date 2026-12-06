import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { product } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { saveProduct } from '#lib/server/products.ts';
import { aliasesText, toValues } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const p = id && (await db.select().from(product).where(eq(product.id, id)).get());
	if (!id || !p) error(404);
	return {
		id,
		name: p.name,
		values: { ...toValues(p), aliases: await aliasesText(db, 'product', id) }
	};
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return saveProduct(db, await request.formData(), id);
	}
};
