import { db } from '../db/db';
import { migrate } from 'drizzle-orm/libsql/migrator';

// oxlint-disable-next-line typescript/strict-void-return, typescript/no-misused-promises
export default defineNitroPlugin(async () => {
  await migrate(db, { migrationsFolder: process.env.DB_MIGRATIONS_FOLDER ?? '' });
});
