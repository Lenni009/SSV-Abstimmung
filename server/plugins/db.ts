import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from '../db/db';

export default defineNitroPlugin(async () => {
  await migrate(db, { migrationsFolder: process.env.DB_MIGRATIONS_FOLDER ?? '' });
});
