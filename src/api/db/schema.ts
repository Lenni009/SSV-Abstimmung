import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users_table', {
  id: int().primaryKey({ autoIncrement: true }),
  user_id: text().notNull(),
  age: int().notNull(),
  email: text().notNull().unique(),
});
