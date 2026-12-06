import { desc } from 'drizzle-orm';
import { note } from '#lib/server/db/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => {
	const tag = url.searchParams.get('tag')?.trim() || null;
	const rows = await db
		.select({ id: note.id, title: note.title, tags: note.tags, updatedAt: note.updatedAt })
		.from(note)
		.orderBy(desc(note.updatedAt));
	const tagsOf = (t: string | null) =>
		t
			? t
					.split(',')
					.map((x) => x.trim())
					.filter(Boolean)
			: [];
	const allTags = [...new Set(rows.flatMap((r) => tagsOf(r.tags)))].sort((a, b) =>
		a.localeCompare(b, 'bg')
	);
	return {
		tag,
		allTags,
		notes: rows
			.map((r) => ({ ...r, tags: tagsOf(r.tags) }))
			.filter((r) => !tag || r.tags.includes(tag))
	};
};
