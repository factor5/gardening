/** Run the generated SQL on a real SQLite database with the app's migrations. */
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { parseDoc } from './doc.ts';
import { extract } from './extract.ts';
import { toSql } from './sql.ts';

const DOC = String.raw`# 2030

10.03. боролезов, акарзин

12.04. засадени: слива стенли

03.05. инсектицид??

|  |  |  |  |  |  |
| :-: | :-: | :-: | :-: | :-: | :-: |
| \\\#100 |  | \[Слива Стенли\](https://nursery.example/100.html) | 12.50 лв. | 1 pcs | \*\*12.50 лв.\*\* |

# Съвети по видове

## Слива

Обича слънце.
`;

function database() {
	const db = new DatabaseSync(':memory:');
	const dir = 'drizzle/migrations';
	for (const f of readdirSync(dir)
		.filter((f) => f.endsWith('.sql'))
		.sort())
		db.exec(readFileSync(`${dir}/${f}`, 'utf8').replaceAll('--> statement-breakpoint', ''));
	return db;
}

const count = (db: DatabaseSync, table: string) =>
	(db.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n;

describe('toSql', () => {
	const sql = toSql(extract(parseDoc(DOC), { docUrl: 'https://docs.example/doc' }));

	it('loads the records with their links', () => {
		const db = database();
		db.exec(sql);
		expect(count(db, 'activity')).toBe(2);
		expect(count(db, 'activity_product')).toBe(2);
		expect(count(db, 'review_item')).toBe(1);
		const plum = db
			.prepare(
				`SELECT p.price, p.currency, p.order_ref, v.name AS variety, s.name AS species
			 FROM plant p JOIN species s ON s.id = p.species_id JOIN variety v ON v.id = p.variety_id`
			)
			.get();
		expect(plum).toEqual({
			price: 12.5,
			currency: 'BGN',
			order_ref: '#100',
			variety: 'Стенли',
			species: 'Слива'
		});
		const link = db.prepare(`SELECT target_type FROM note_link`).get();
		expect(link).toEqual({ target_type: 'species' });
		const alias = db.prepare(`SELECT alias FROM alias`).get();
		expect(alias).toEqual({ alias: 'боролезов' });
	});

	it('changes nothing on a second run, and does not bring back deleted or edited records', () => {
		const db = database();
		db.exec(sql);
		db.exec(`DELETE FROM activity_product WHERE activity_id = (SELECT min(id) FROM activity)`);
		db.exec(`DELETE FROM activity WHERE id = (SELECT min(id) FROM activity)`);
		db.exec(`UPDATE plant SET price = 10`);
		db.exec(`UPDATE review_item SET status = 'rejected'`);
		db.exec(sql);
		expect(count(db, 'activity')).toBe(1);
		expect(db.prepare(`SELECT price FROM plant`).get()).toEqual({ price: 10 });
		expect(db.prepare(`SELECT status FROM review_item`).get()).toEqual({ status: 'rejected' });
	});
});
