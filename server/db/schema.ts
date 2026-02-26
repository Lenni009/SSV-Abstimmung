import { integer, primaryKey, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';

// usernames and their unique id (hashed email)
export const users = sqliteTable('users', {
  id: text()
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  emailHash: text().notNull().unique(),
  userName: text().notNull(),
  customName: text(),
  changedAt: integer().notNull().default(0),
});

export const voteData = sqliteTable('vote_data', {
  id: integer().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  description: text().notNull().default(''),
  board: text().notNull(),
  isPersonVote: integer({ mode: 'boolean' }).notNull(),
  isSecret: integer({ mode: 'boolean' }).notNull(),
  isJoinEnabled: integer({ mode: 'boolean' }).notNull().default(true),
  hasStarted: integer({ mode: 'boolean' }).notNull().default(false),
  isClosed: integer({ mode: 'boolean' }).notNull().default(false),
  isPublished: integer({ mode: 'boolean' }).notNull().default(false),
  isDeleted: integer({ mode: 'boolean' }).notNull().default(false),
  createdBy: text()
    .notNull()
    .references(() => users.id),
  createdAt: integer()
    .notNull()
    .default(sql`(unixepoch())`),
});

// which users are allowed for which vote
export const userVotes = sqliteTable(
  'user_votes',
  {
    userId: text()
      .notNull()
      .references(() => users.id),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    isEntitled: integer({ mode: 'boolean' }).notNull().default(false), // is entitled to vote
    hasVoted: integer({ mode: 'boolean' }).notNull().default(false), // not necessarily true if the person participated in the vote but did not send their ballot (auto-abstain)
  },
  (t) => [primaryKey({ columns: [t.userId, t.voteId] })],
);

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
  (t) => [unique().on(t.voteId, t.candidate)],
);

// ballots for normal votes
export const normalVotes = sqliteTable(
  'normal_votes',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userId: text().references(() => users.id),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    agree: integer({ mode: 'boolean' }).notNull().default(false),
    disagree: integer({ mode: 'boolean' }).notNull().default(false),
    abstain: integer({ mode: 'boolean' }).notNull().default(false),
  },
  (t) => [unique().on(t.userId, t.voteId)],
);

// ballots for person votes
export const personVotes = sqliteTable(
  'person_votes',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userId: text().references(() => users.id),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
    vote0: integer().references(() => voteCandidates.id),
    vote1: integer().references(() => voteCandidates.id),
    vote2: integer().references(() => voteCandidates.id),
  },
  (t) => [unique().on(t.userId, t.voteId)],
);

// who has ignored which votes
export const ignoredVotes = sqliteTable(
  'ignored_votes',
  {
    userId: text().references(() => users.id),
    voteId: integer()
      .notNull()
      .references(() => voteData.id),
  },
  (t) => [primaryKey({ columns: [t.userId, t.voteId] })],
);
