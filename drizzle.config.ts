import { defineConfig } from 'drizzle-kit';

// Used only to generate SQL migrations from the schema (npm run db:generate).
// Migrations are applied with wrangler: see docs/development.md.
export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle/migrations',
	dialect: 'sqlite',
	verbose: true,
	strict: true
});
