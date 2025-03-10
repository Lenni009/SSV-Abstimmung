import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: process.env.DB_MIGRATIONS_FOLDER ?? '',
  schema: './src/api/db/schema.ts',
  dialect: 'sqlite',
  casing: 'snake_case',
  dbCredentials: {
    url: process.env.DB_FILE_NAME ?? '',
  },
});
