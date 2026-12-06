import { plantFormOptions, savePlant } from '#lib/server/plants.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => ({
	...(await plantFormOptions(db)),
	values: {
		speciesId: url.searchParams.get('species') ?? '',
		varietyId: url.searchParams.get('variety') ?? '',
		locationId: url.searchParams.get('location') ?? ''
	}
});

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => savePlant(db, await request.formData())
};
