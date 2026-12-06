import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { species } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { aliasesText, toValues } from '#lib/server/repo.ts';
import { saveSpecies } from '#lib/server/species.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const s = id && (await db.select().from(species).where(eq(species.id, id)).get());
	if (!id || !s) error(404);
	return {
		id,
		name: s.name,
		values: { ...toValues(s), aliases: await aliasesText(db, 'species', id) }
	};
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return saveSpecies(db, await request.formData(), id);
	}
};
