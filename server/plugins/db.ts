import { db } from '../db/db';
import { migrate } from 'drizzle-orm/libsql/migrator';

export default defineNitroPlugin(async () => {
  await migrate(db, { migrationsFolder: process.env.DB_MIGRATIONS_FOLDER ?? '' });
});
