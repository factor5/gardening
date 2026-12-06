import { saveVariety, speciesOptions } from '#lib/server/varieties.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => ({
	species: await speciesOptions(db),
	values: { speciesId: url.searchParams.get('species') ?? '' }
});

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => saveVariety(db, await request.formData())
};
