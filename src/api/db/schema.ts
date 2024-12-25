import { sql } from 'drizzle-orm';
import { int, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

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
export const userVotes = sqliteTable(
  'user_votes',
  {
    id: int().primaryKey({ autoIncrement: true }),
    userId: text()
      .notNull()
      .references(() => users.userId),
    voteId: int()
      .notNull()
      .references(() => voteData.id),
    isConnected: int().notNull().default(1), // for the vote lobby to know who is currently there
    isEntitled: int().notNull().default(0), // is entitled to vote
    hasVoted: int().notNull().default(0), // not necessarily 1 if the person participated in the vote but did not send their ballot (auto-abstain)
    isBlocked: int().notNull().default(0),
  },
  (t) => ({
    unq: unique().on(t.userId, t.voteId),
  })
);

// usernames and their auth tokens
export const users = sqliteTable('users', {
  userId: text().primaryKey(),
  token: text().unique(),
});

// people that can be voted for
export const voteCandidates = sqliteTable(
  'vote_candidates',
  {
    id: int().primaryKey({ autoIncrement: true }),
    voteId: int()
      .notNull()
      .references(() => voteData.id),
    candidate: text().notNull(),
  },
  (t) => ({
    unq: unique().on(t.voteId, t.candidate),
  })
);

// ballots for normal votes
export const normalVotes = sqliteTable(
  'normal_votes',
  {
    id: int().primaryKey({ autoIncrement: true }),
    userId: text().references(() => users.userId),
    voteId: int()
      .notNull()
      .references(() => voteData.id),
    agree: int().notNull().default(0),
    disagree: int().notNull().default(0),
    abstain: int().notNull().default(0),
  },
  (t) => ({
    unq: unique().on(t.userId, t.voteId),
  })
);

// ballots for person votes
export const personVotes = sqliteTable(
  'person_votes',
  {
    id: int().primaryKey({ autoIncrement: true }),
    userId: text().references(() => users.userId),
    voteId: int()
      .notNull()
      .references(() => voteData.id),
    vote0: text().references(() => voteCandidates.candidate),
    vote1: text().references(() => voteCandidates.candidate),
    vote2: text().references(() => voteCandidates.candidate),
  },
  (t) => ({
    unq: unique().on(t.userId, t.voteId),
  })
);
