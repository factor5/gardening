import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { aliasesText, toValues } from '#lib/server/repo.ts';
import { saveVariety, speciesOptions } from '#lib/server/varieties.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const v = id && (await db.select().from(variety).where(eq(variety.id, id)).get());
	if (!id || !v) error(404);
	return {
		id,
		name: v.name,
		species: await speciesOptions(db),
		values: { ...toValues(v), aliases: await aliasesText(db, 'variety', id) }
	};
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return saveVariety(db, await request.formData(), id);
	}
};
