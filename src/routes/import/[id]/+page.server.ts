import { error } from '@sveltejs/kit';
import { parseId } from '#lib/server/forms.ts';
import { acceptItem, loadItem, rejectItem } from '#lib/server/review.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	if (!id) error(404);
	return loadItem(db, id);
};

export const actions: Actions = {
	accept: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return acceptItem(db, id, await request.formData());
	},
	reject: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return rejectItem(db, id);
	}
};
