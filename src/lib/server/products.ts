import { redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Db } from './db/index.ts';
import { product, productKinds } from './db/schema.ts';
import { FormReader, isUniqueViolation } from './forms.ts';
import { now, saveAliases } from './repo.ts';

export async function saveProduct(db: Db, data: FormData, id?: number) {
	const f = new FormReader(data);
	const detailsUrl = f.url('detailsUrl');
	const record = {
		name: f.requiredText('name', { max: 200 }),
		kind: f.choice('kind', productKinds, 'other'),
		activeIngredients: f.text('activeIngredients', { max: 500 }),
		moaGroup: f.text('moaGroup', { max: 100 }),
		targets: f.text('targets', { max: 500 }),
		dose: f.text('dose', { max: 500 }),
		waitingDays: f.integer('waitingDays', { min: 0 }),
		notes: f.text('notes'),
		detailsUrl,
		detailsCheckedOn: f.text('detailsCheckedOn', { max: 20 }),
		detailsMethod: 'manual' as const
	};
	const aliases = f.text('aliases');
	if (!f.ok) return f.failure();

	let savedId = id;
	try {
		if (id) {
			await db
				.update(product)
				.set({ ...record, updatedAt: now })
				.where(eq(product.id, id));
		} else {
			const [row] = await db.insert(product).values(record).returning({ id: product.id });
			savedId = row.id;
		}
	} catch (err) {
		if (!isUniqueViolation(err)) throw err;
		f.errors.name = 'duplicate';
		return f.failure();
	}
	await saveAliases(db, 'product', savedId!, aliases);
	redirect(303, `/products/${savedId}`);
}
