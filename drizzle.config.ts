import { defineConfig } from 'drizzle-kit';
import process from "node:process";

export default defineConfig({
  out: './drizzle',
  schema: './src/backend/db/schema.ts',
  dialect: 'sqlite',
  casing: 'snake_case',
  dbCredentials: {
    url: process.env.DB_FILE_NAME ?? '',
  },
});
