import { parentOptions, saveLocation } from '#lib/server/locations.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => ({
	parents: await parentOptions(db),
	values: { parentId: url.searchParams.get('parent') ?? '' }
});

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => saveLocation(db, await request.formData())
};
