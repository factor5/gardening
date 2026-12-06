/** Small database helpers shared by the pages. */
import { and, eq, sql } from 'drizzle-orm';
import type { Db } from './db/index.ts';
import { alias } from './db/schema.ts';

export const now = sql`(CURRENT_TIMESTAMP)`;

type AliasTarget = 'species' | 'variety' | 'product' | 'location';

/** Aliases as text, one per line, for a form. */
export async function aliasesText(db: Db, targetType: AliasTarget, targetId: number) {
	const rows = await db
		.select({ alias: alias.alias })
		.from(alias)
		.where(and(eq(alias.targetType, targetType), eq(alias.targetId, targetId)))
		.orderBy(alias.alias);
	return rows.map((r) => r.alias).join('\n');
}

/** Split a one-per-line field into unique, trimmed lines. */
export function lines(text: string | null): string[] {
	if (!text) return [];
	return [
		...new Set(
			text
				.split(/\r?\n/)
				.map((l) => l.trim())
				.filter(Boolean)
		)
	];
}

/** Replace all aliases of a record. */
export async function saveAliases(
	db: Db,
	targetType: AliasTarget,
	targetId: number,
	text: string | null
) {
	const names = lines(text);
	await db.delete(alias).where(and(eq(alias.targetType, targetType), eq(alias.targetId, targetId)));
	if (names.length) {
		await db.insert(alias).values(names.map((a) => ({ targetType, targetId, alias: a })));
	}
}

export async function deleteAliases(db: Db, targetType: AliasTarget, targetId: number) {
	await db.delete(alias).where(and(eq(alias.targetType, targetType), eq(alias.targetId, targetId)));
}

/** Form values (strings) from a record, for pre-filling an edit form. */
export function toValues(record: Record<string, unknown>): Record<string, string> {
	const out: Record<string, string> = {};
	for (const [k, v] of Object.entries(record)) {
		out[k] =
			typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '';
	}
	return out;
}
