import { defineConfig } from 'drizzle-kit';

const url = process.env.DB_URL;

if (!url) {
	throw new Error('DB_URL belum disetel di variabel lingkungan');
}

export default defineConfig({
	schema: ['./src/modules/**/*.schema.ts', './src/modules/**/*.relations.ts'],
	tablesFilter: ['!pg_stat_statements*'],
	out: './drizzle',
	dialect: 'postgresql',
	dbCredentials: { url }
});
