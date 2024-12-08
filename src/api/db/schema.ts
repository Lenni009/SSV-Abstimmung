import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const voteData = sqliteTable('vote_data', {
  id: int().primaryKey({ autoIncrement: true }),
  voteId: text().notNull().unique(),
  title: text().notNull(),
  isPersonVote: int().notNull(),
  isSecret: int().notNull(),
  isClosed: int().notNull(),
  creationDate: int().notNull(),
});

export const normalVotes = sqliteTable('normal_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text().notNull(),
  voteId: text().notNull(),
  agree: int().notNull(),
  disagree: int().notNull(),
  abstain: int().notNull(),
});

export const personVotes = sqliteTable('person_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text().notNull(),
  voteId: text().notNull(),
  vote0: text(),
  vote1: text(),
  vote2: text(),
});
