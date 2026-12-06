import { saveProduct } from '#lib/server/products.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => saveProduct(db, await request.formData())
};
