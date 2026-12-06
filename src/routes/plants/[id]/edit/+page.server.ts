import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { plant } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { plantFormOptions, savePlant } from '#lib/server/plants.ts';
import { toValues } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const p = id && (await db.select().from(plant).where(eq(plant.id, id)).get());
	if (!id || !p) error(404);
	return { id, ...(await plantFormOptions(db)), values: toValues(p) };
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return savePlant(db, await request.formData(), id);
	}
};
