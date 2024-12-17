import { sql } from 'drizzle-orm';
import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const voteData = sqliteTable('vote_data', {
  id: int().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  board: text().notNull(),
  isPersonVote: int().notNull(),
  isSecret: int().notNull(),
  hasStarted: int().notNull().default(0),
  isClosed: int().notNull().default(0),
  createdBy: text().notNull(),
  createdAt: int()
    .notNull()
    .default(sql`(unixepoch())`),
});

export const userVotes = sqliteTable('user_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text()
    .notNull()
    .references(() => users.userId),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  hasVoted: int().notNull(),
});

export const users = sqliteTable('users', {
  userId: text().primaryKey(),
  token: text().notNull().unique(),
});

export const allowedUsers = sqliteTable('allowed_users', {
  id: int().primaryKey({ autoIncrement: true }),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  userId: text()
    .notNull()
    .references(() => users.userId),
});

export const normalVotes = sqliteTable('normal_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text()
    .notNull()
    .references(() => users.userId),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  agree: int().notNull(),
  disagree: int().notNull(),
  abstain: int().notNull(),
});

export const personVotes = sqliteTable('person_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  vote0: text(),
  vote1: text(),
  vote2: text(),
});
