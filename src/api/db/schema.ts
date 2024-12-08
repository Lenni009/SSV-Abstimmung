import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const voteData = sqliteTable('vote_data', {
  id: int().primaryKey({ autoIncrement: true }),
  vote_id: text().notNull().unique(),
  title: text().notNull(),
  is_person_vote: int().notNull(),
  is_secret: int().notNull(),
  is_closed: int().notNull(),
  creation_date: int().notNull(),
});

export const normalVotes = sqliteTable('normal_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  user_id: text().notNull(),
  vote_id: text().notNull(),
  agree: int().notNull(),
  disagree: int().notNull(),
  abstain: int().notNull(),
});

export const personVotes = sqliteTable('person_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  user_id: text().notNull(),
  vote_id: text().notNull(),
  vote_0: text(),
  vote_1: text(),
  vote_2: text(),
});
