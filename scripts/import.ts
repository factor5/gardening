/**
 * Google Doc import (D1), step 1: read the doc's Markdown export and write
 *   <out>/bundle.json  what was found
 *   <out>/import.sql   SQL to load it (safe to run again)
 *   <out>/report.md    counts and the lines sent to review
 *
 * Usage:
 *   npm run import -- <doc.md> [--doc-url <link to the doc>] [--out import]
 * then load it:
 *   npm run import:apply:local     (the dev database)
 *   npm run import:apply:remote    (the deployed database)
 *
 * The output folder holds the doc's contents: it is ignored by git and must
 * stay out of the repository, which is public.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { parseDoc } from '../src/lib/import/doc.ts';
import { extract } from '../src/lib/import/extract.ts';
import { report } from '../src/lib/import/report.ts';
import { toSql } from '../src/lib/import/sql.ts';

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		'doc-url': { type: 'string' },
		out: { type: 'string', default: 'import' }
	}
});

const [input] = positionals;
if (!input) {
	console.error('Usage: npm run import -- <doc.md> [--doc-url <link>] [--out import]');
	process.exit(1);
}

const docUrl = values['doc-url'] ?? process.env.IMPORT_DOC_URL ?? null;
const bundle = extract(parseDoc(readFileSync(input, 'utf8')), { docUrl });
const out = values.out;
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'bundle.json'), `${JSON.stringify(bundle, null, '\t')}\n`);
writeFileSync(join(out, 'import.sql'), toSql(bundle));
const text = report(bundle);
writeFileSync(join(out, 'report.md'), text);

console.log(text.split('\n## ')[0].trim());
console.log(
	`\nWrote ${join(out, 'bundle.json')}, ${join(out, 'import.sql')} and ${join(out, 'report.md')}.`
);
console.log('Next: npm run import:apply:local (or :remote), then work through /import in the app.');
