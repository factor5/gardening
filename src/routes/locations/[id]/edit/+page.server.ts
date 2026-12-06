import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { location } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { parentOptions, saveLocation } from '#lib/server/locations.ts';
import { toValues } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const l = id && (await db.select().from(location).where(eq(location.id, id)).get());
	if (!id || !l) error(404);
	return { id, name: l.name, parents: await parentOptions(db, id), values: toValues(l) };
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return saveLocation(db, await request.formData(), id);
	}
};
