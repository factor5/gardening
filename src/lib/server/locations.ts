import { redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { descendantsOf, flattenTree } from '#lib/tree.ts';
import type { Db } from './db/index.ts';
import { location } from './db/schema.ts';
import { FormReader } from './forms.ts';
import { now } from './repo.ts';

export async function locationTree(db: Db) {
	const rows = await db
		.select({
			id: location.id,
			parentId: location.parentId,
			name: location.name,
			sortOrder: location.sortOrder
		})
		.from(location);
	return flattenTree(rows);
}

/** Locations that may be chosen as the parent of `id` (not itself or anything under it). */
export async function parentOptions(db: Db, id?: number) {
	const tree = await locationTree(db);
	if (!id) return tree;
	const blocked = descendantsOf(tree, id);
	return tree.filter((n) => !blocked.has(n.id));
}

export async function saveLocation(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const record = {
		name: f.requiredText('name', { max: 200 }),
		parentId: f.id('parentId'),
		description: f.text('description'),
		sortOrder: f.integer('sortOrder') ?? 0
	};
	if (id && record.parentId) {
		const tree = await locationTree(db);
		if (descendantsOf(tree, id).has(record.parentId)) f.errors.parentId = 'invalid';
	}
	if (!f.ok) return f.failure();

	let savedId = id;
	if (id) {
		await db
			.update(location)
			.set({ ...record, updatedAt: now })
			.where(eq(location.id, id));
	} else {
		const [row] = await db.insert(location).values(record).returning({ id: location.id });
		savedId = row.id;
	}
	redirect(303, `/locations/${savedId}`);
}
