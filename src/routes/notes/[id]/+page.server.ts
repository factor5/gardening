import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { renderMarkdown } from '#lib/markdown.ts';
import { note } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { linkOptions, linksOf } from '#lib/server/notes.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { db } }) => {
	const id = parseId(params.id);
	const n = id && (await db.select().from(note).where(eq(note.id, id)).get());
	if (!id || !n) error(404);
	const [links, options] = await Promise.all([linksOf(db, id), linkOptions(db)]);
	const pick = <T extends { id: number }>(list: T[], ids: number[]) =>
		list.filter((x) => ids.includes(x.id));
	return {
		note: n,
		html: renderMarkdown(n.body),
		about: {
			categories: links.category,
			species: pick(options.species, links.species),
			varieties: pick(options.varieties, links.variety),
			products: pick(options.products, links.product)
		}
	};
};

export const actions: Actions = {
	delete: async ({ params, locals: { db } }) => {
		const id = parseId(params.id);
		if (!id) error(404);
		await db.delete(note).where(eq(note.id, id));
		redirect(303, '/notes');
	}
};
