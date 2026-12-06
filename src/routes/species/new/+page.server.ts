import { saveSpecies } from '#lib/server/species.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => saveSpecies(db, await request.formData())
};
