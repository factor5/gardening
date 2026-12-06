import { fail, redirect } from '@sveltejs/kit';
import { and, asc, desc, eq, inArray, or } from 'drizzle-orm';
import type { Db } from './db/index.ts';
import { note, noteLink, product, species, speciesCategories, variety } from './db/schema.ts';
import { FormReader } from './forms.ts';
import { now } from './repo.ts';

type Target =
	{ type: 'species' | 'variety' | 'product'; id: number } | { type: 'category'; key: string };

/** Notes linked to any of the given targets, newest first. */
export async function notesFor(db: Db, targets: Target[]) {
	if (!targets.length) return [];
	const conditions = targets.map((t) =>
		t.type === 'category'
			? and(eq(noteLink.targetType, 'category'), eq(noteLink.targetKey, t.key))
			: and(eq(noteLink.targetType, t.type), eq(noteLink.targetId, t.id))
	);
	const links = await db
		.selectDistinct({ noteId: noteLink.noteId })
		.from(noteLink)
		.where(or(...conditions));
	if (!links.length) return [];
	return db
		.select({ id: note.id, title: note.title, updatedAt: note.updatedAt })
		.from(note)
		.where(
			inArray(
				note.id,
				links.map((l) => l.noteId)
			)
		)
		.orderBy(desc(note.updatedAt));
}

export interface NoteLinks {
	category: string[];
	species: number[];
	variety: number[];
	product: number[];
}

export const emptyLinks = (): NoteLinks => ({
	category: [],
	species: [],
	variety: [],
	product: []
});

/** Everything a note can be linked to, for the form. */
export async function linkOptions(db: Db) {
	const [s, v, p] = await Promise.all([
		db.select({ id: species.id, name: species.name }).from(species).orderBy(asc(species.name)),
		db
			.select({ id: variety.id, name: variety.name, speciesName: species.name })
			.from(variety)
			.innerJoin(species, eq(variety.speciesId, species.id))
			.orderBy(asc(species.name), asc(variety.name)),
		db.select({ id: product.id, name: product.name }).from(product).orderBy(asc(product.name))
	]);
	return { species: s, varieties: v, products: p };
}

export async function linksOf(db: Db, noteId: number): Promise<NoteLinks> {
	const rows = await db.select().from(noteLink).where(eq(noteLink.noteId, noteId));
	const links = emptyLinks();
	for (const r of rows) {
		if (r.targetType === 'category') links.category.push(r.targetKey);
		else links[r.targetType].push(r.targetId);
	}
	return links;
}

export async function saveNote(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const record = {
		title: f.requiredText('title', { max: 300 }),
		body: f.text('body') ?? '',
		tags:
			f
				.text('tags', { max: 500 })
				?.split(',')
				.map((t) => t.trim())
				.filter(Boolean)
				.join(', ') || null,
		source: f.text('source', { max: 1000 })
	};
	const links: NoteLinks = {
		category: data
			.getAll('category')
			.map(String)
			.filter((c) => (speciesCategories as readonly string[]).includes(c)),
		species: f.ids('species'),
		variety: f.ids('variety'),
		product: f.ids('product')
	};
	if (!f.ok) return fail(400, { errors: f.errors, values: f.values, links });

	let noteId = id;
	if (id) {
		await db
			.update(note)
			.set({ ...record, updatedAt: now })
			.where(eq(note.id, id));
	} else {
		const [row] = await db.insert(note).values(record).returning({ id: note.id });
		noteId = row.id;
	}
	const rows = [
		...links.category.map((key) => ({
			noteId: noteId!,
			targetType: 'category' as const,
			targetId: 0,
			targetKey: key
		})),
		...(['species', 'variety', 'product'] as const).flatMap((type) =>
			links[type].map((targetId) => ({
				noteId: noteId!,
				targetType: type,
				targetId,
				targetKey: ''
			}))
		)
	];
	await db.delete(noteLink).where(eq(noteLink.noteId, noteId!));
	if (rows.length) await db.insert(noteLink).values(rows);
	redirect(303, `/notes/${noteId}`);
}
