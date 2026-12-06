import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { note } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { linkOptions, linksOf, saveNote } from '#lib/server/notes.ts';
import { toValues } from '#lib/server/repo.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const n = id && (await db.select().from(note).where(eq(note.id, id)).get());
	if (!id || !n) error(404);
	const [links, options] = await Promise.all([linksOf(db, id), linkOptions(db)]);
	return { id, title: n.title, values: toValues(n), links, options };
};

export const actions: Actions = {
	default: async ({ params, request, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		return saveNote(db, await request.formData(), id);
	}
};
