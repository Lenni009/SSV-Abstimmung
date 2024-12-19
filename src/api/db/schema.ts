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
  createdBy: text()
    .notNull()
    .references(() => users.userId),
  createdAt: int()
    .notNull()
    .default(sql`(unixepoch())`),
});

// which users are allowed for which vote
export const userVotes = sqliteTable('user_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text()
    .notNull()
    .references(() => users.userId),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  hasVoted: int().notNull().default(0),
  isBlocked: int().notNull().default(0),
});

// usernames and their auth tokens
export const users = sqliteTable('users', {
  userId: text().primaryKey(),
  token: text().notNull().unique(),
});

// people that can be voted for
export const voteCandidates = sqliteTable('vote_candidates', {
  id: int().primaryKey({ autoIncrement: true }),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  candidate: text().notNull(),
});

// ballots for normal votes
export const normalVotes = sqliteTable('normal_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text().references(() => users.userId),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  agree: int().notNull(),
  disagree: int().notNull(),
  abstain: int().notNull(),
});

// ballots for person votes
export const personVotes = sqliteTable('person_votes', {
  id: int().primaryKey({ autoIncrement: true }),
  userId: text().references(() => users.userId),
  voteId: int()
    .notNull()
    .references(() => voteData.id),
  vote0: text().references(() => voteCandidates.candidate),
  vote1: text().references(() => voteCandidates.candidate),
  vote2: text().references(() => voteCandidates.candidate),
});
