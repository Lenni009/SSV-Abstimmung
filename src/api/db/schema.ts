import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

export const voteData = sqliteTable('vote_data', {
  id: integer().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  board: text().notNull(),
  isPersonVote: integer({ mode: 'boolean' }).notNull(),
  isSecret: integer({ mode: 'boolean' }).notNull(),
  hasStarted: integer({ mode: 'boolean' }).notNull().default(false),
  isClosed: integer({ mode: 'boolean' }).notNull().default(false),
  createdBy: text()
    .notNull()
    .references(() => users.userName),
  createdAt: integer()
    .notNull()
    .default(sql`(unixepoch())`),
});

// which users are allowed for which vote
export const userVotes = sqliteTable(
  'user_votes',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userName: text()
      .notNull()
      .references(() => users.userName),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    isConnected: integer({ mode: 'boolean' }).notNull().default(true), // for the vote lobby to know who is currently there
    isEntitled: integer({ mode: 'boolean' }).notNull().default(false), // is entitled to vote
    hasVoted: integer({ mode: 'boolean' }).notNull().default(false), // not necessarily true if the person participated in the vote but did not send their ballot (auto-abstain)
    isBlocked: integer({ mode: 'boolean' }).notNull().default(false),
  },
  (t) => [unique().on(t.userName, t.voteId)]
);

// usernames and their unique id number (hashed email)
export const users = sqliteTable('users', {
  userName: text().primaryKey(),
  userId: text().unique(),
});

// people that can be voted for
export const voteCandidates = sqliteTable(
  'vote_candidates',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    candidate: text().notNull(),
  },
  (t) => [unique().on(t.voteId, t.candidate)]
);

// ballots for normal votes
export const normalVotes = sqliteTable(
  'normal_votes',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userName: text().references(() => users.userName),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    agree: integer({ mode: 'boolean' }).notNull().default(false),
    disagree: integer({ mode: 'boolean' }).notNull().default(false),
    abstain: integer({ mode: 'boolean' }).notNull().default(false),
  },
  (t) => [unique().on(t.userName, t.voteId)]
);

// ballots for person votes
export const personVotes = sqliteTable(
  'person_votes',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userName: text().references(() => users.userName),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    vote0: text().references(() => voteCandidates.candidate),
    vote1: text().references(() => voteCandidates.candidate),
    vote2: text().references(() => voteCandidates.candidate),
  },
  (t) => [unique().on(t.userName, t.voteId)]
);
