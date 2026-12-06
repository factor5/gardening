import { emptyLinks, linkOptions, saveNote } from '#lib/server/notes.ts';
import { parseId } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => {
	const links = emptyLinks();
	const s = parseId(url.searchParams.get('species') ?? '');
	const v = parseId(url.searchParams.get('variety') ?? '');
	const p = parseId(url.searchParams.get('product') ?? '');
	if (s) links.species.push(s);
	if (v) links.variety.push(v);
	if (p) links.product.push(p);
	return { options: await linkOptions(db), links };
};

export const actions: Actions = {
	default: async ({ request, locals: { db } }) => saveNote(db, await request.formData())
};
