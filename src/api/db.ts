import * as schema from './db/schema';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { and, asc, between, or, desc, eq, like, SQL } from 'drizzle-orm';
import { voteData, normalVotes, personVotes, voteCandidates, users, userVotes } from './db/schema';
import type { PersonVoteSubmission, VoteCreationRequest, NormalVoteSubmission } from '../shared/types/contracts';
import { invertedVoteOptions } from '@/shared/variables/voteOptions';
import { dayInMs } from '@/shared/variables/time';

const db = drizzle({ connection: process.env.DB_FILE_NAME ?? '', casing: 'snake_case', schema });

async function enterVoteCreationData(data: VoteCreationRequest, userId: string) {
  const vote: typeof voteData.$inferInsert = {
    title: data.title,
    board: data.board,
    isPersonVote: data.isPersonVote,
    isSecret: data.isSecret,
    createdBy: userId,
  };

  const { voteId } = (await db.insert(voteData).values(vote).returning({ voteId: voteData.id }))[0];
  return voteId;
}

async function enterPersonVoteCandidates(voteId: number, candidates: string[]) {
  const uniqueCandidatesSet = new Set(candidates);
  const uniqueCandidates = Array.from(uniqueCandidatesSet);
  const enteredEntries = uniqueCandidates.map((candidate) => {
    const entry = {
      voteId,
      candidate,
    };
    return db.insert(voteCandidates).values(entry);
  });
  await Promise.all(enteredEntries);
}

export async function createVote(data: VoteCreationRequest, userId: string) {
  const voteId = await enterVoteCreationData(data, userId);
  if (data.candidates.length) {
    enterPersonVoteCandidates(voteId, data.candidates);
  }
  return voteId;
}

// yes/no/abstain
export async function addNormalBallot(voteId: number, userId: string | null, data: NormalVoteSubmission) {
  const voteString = invertedVoteOptions[data.vote];

  const vote: typeof normalVotes.$inferInsert = {
    userId,
    voteId,
    [voteString]: true,
  };

  await db.insert(normalVotes).values(vote);
}

// person1,person1,person2
export async function addPersonBallot(voteId: number, userId: string | null, data: PersonVoteSubmission) {
  const vote: typeof personVotes.$inferInsert = {
    userId,
    voteId,
    vote0: data.votes[0],
    vote1: data.votes[1],
    vote2: data.votes[2],
  };

  await db.insert(personVotes).values(vote);
}

// has person x voted?
export async function getUserVoteStatus(voteId: number, token: string) {
  const result = await db
    .select({ hasVoted: userVotes.hasVoted })
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.token, token), eq(userVotes.voteId, voteId)));
  return result[0];
}

// closes a vote
export async function closeVote(voteId: number) {
  await db.update(voteData).set({ isClosed: true }).where(eq(voteData.id, voteId));
}

// whether a vote is open or closed
export async function getVoteOpenStatus(voteId: number) {
  const result = await db
    .select({ isClosed: voteData.isClosed, hasStarted: voteData.hasStarted })
    .from(voteData)
    .where(eq(voteData.id, voteId));
  // FIXME: this might fail if there are no results
  const { isClosed, hasStarted } = result[0];
  return hasStarted && !isClosed;
}

// store user access token
export async function storeToken(userId: string, token: string) {
  const userObj = {
    userId,
    token,
  };
  await db.insert(users).values(userObj).onConflictDoUpdate({
    target: users.userId,
    set: { token },
  });
}

// revoke user access token
export async function revokeToken(token: string) {
  await db.update(users).set({ token: null }).where(eq(users.token, token));
}

export async function getUserIdFromToken(token: string) {
  const result = await db.select({ userId: users.userId }).from(users).where(eq(users.token, token));
  const { userId } = result[0];
  return userId;
}

// get metadata for closed votes, optionally with filters applied
export async function getClosedVotes(
  searchText?: string,
  board?: string,
  date?: string,
  myVotes?: string,
  token?: string
) {
  const filters: SQL[] = [eq(voteData.isClosed, true)];
  if (searchText) filters.push(like(voteData.title, `%${searchText.toLowerCase()}%`));
  if (board) filters.push(eq(voteData.board, board));
  if (date) {
    const dateNumber = parseInt(date);
    if (!isNaN(dateNumber)) {
      const currentDay = new Date(dateNumber).setHours(0, 0, 0, 0);
      const nextDay = currentDay + dayInMs;
      filters.push(between(voteData.createdAt, currentDay / 1000, nextDay / 1000));
    }
  }

  // votes that the user created
  const userIsCreator = db
    .select({ id: voteData.id })
    .from(voteData)
    .innerJoin(users, eq(users.userId, voteData.createdBy))
    .where(myVotes && token ? eq(users.token, token) : undefined)
    .as('user_is_creator');

  // votes where the user was entitled to vote
  const userIsEntitled = db
    .select({ id: userVotes.voteId })
    .from(userVotes)
    .innerJoin(users, eq(users.userId, userVotes.userId))
    .where(myVotes && token ? and(eq(users.token, token), eq(userVotes.isEntitled, true)) : undefined)
    .as('user_is_entitled');

  // votes that the user created OR was entitled to vote in
  const userQuery = db
    .select()
    .from(userIsEntitled)
    .fullJoin(userIsCreator, eq(userIsEntitled.id, userIsCreator.id))
    .as('user_is_entitled');

  const result = await db
    .selectDistinct({
      id: voteData.id,
      title: voteData.title,
      board: voteData.board,
      timestamp: voteData.createdAt,
    })
    .from(voteData)
    .innerJoin(
      userQuery,
      or(eq(userQuery.user_is_creator.id, voteData.id), eq(userQuery.user_is_entitled.id, voteData.id))
    )
    .where(and(...filters))
    .orderBy(desc(voteData.createdAt));
  return result;
}

// get the userId of the person who created a vote
export async function getVoteCreator(voteId: number) {
  const result = await db.select({ userId: voteData.createdBy }).from(voteData).where(eq(voteData.id, voteId));
  const { userId } = result[0];
  return userId;
}

// data necessary for voting (title, people to vote for, etc.)
export async function getVoteData(voteId: number) {
  const result = await db
    .select({
      title: voteData.title,
      isPersonVote: voteData.isPersonVote,
      candidate: voteCandidates.candidate,
      hasStarted: voteData.hasStarted,
      isClosed: voteData.isClosed,
    })
    .from(voteData)
    .leftJoin(voteCandidates, eq(voteData.id, voteCandidates.voteId))
    .where(eq(voteData.id, voteId));
  return result;
}

// get block status for a user on a specific vote
export async function getUserBlockStatus(voteId: number, token: string) {
  const result = await db
    .select({ isBlocked: userVotes.isBlocked })
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.token, token), eq(userVotes.voteId, voteId)));

  const isBlocked = Boolean(result[0]?.isBlocked);
  return isBlocked;
}

// starts a vote by setting `hasStarted` to 1
export async function startVote(voteId: number) {
  await db.update(voteData).set({ hasStarted: true }).where(eq(voteData.id, voteId));
}

// whether a user has created a vote and is therefore authorised to edit it
// checks whether the vote with the given voteId was created by the user the given token belongs to
// TODO: this seems kinda redundant with getVoteCreator(), merge the two
export async function getUserVoteCreatorStatus(voteId: number, token: string) {
  const result = await db
    .select()
    .from(voteData)
    .innerJoin(users, eq(voteData.createdBy, users.userId))
    .where(and(eq(users.token, token), eq(voteData.id, voteId)));
  return Boolean(result.length);
}

// when user enters vote lobby
export async function connectUser(voteId: number, token: string) {
  const userId = await getUserIdFromToken(token);
  const user: typeof userVotes.$inferInsert = {
    userId,
    voteId,
  };

  await db
    .insert(userVotes)
    .values(user)
    .onConflictDoUpdate({
      target: [userVotes.userId, userVotes.voteId],
      set: { isConnected: true },
    });
}

// when user leaves vote lobby
export async function disconnectUser(voteId: number, token: string) {
  const userId = await getUserIdFromToken(token);
  await db
    .update(userVotes)
    .set({ isConnected: false })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}

// get connected userIds
export async function getConnectedUsers(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId, isBlocked: userVotes.isBlocked })
    .from(userVotes)
    .where(and(eq(userVotes.isConnected, true), eq(userVotes.voteId, voteId)));
  return result;
}

// block/unblock a user from a vote
export async function setBlockStatus(voteId: number, userId: string, blockStatus: boolean) {
  const result = await db
    .update(userVotes)
    .set({ isBlocked: blockStatus })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)))
    .returning({ isBlocked: userVotes.isBlocked });
  const { isBlocked } = result[0];
  return isBlocked;
}

// whether a user is allowed to participate in a vote
export async function getVoteEntitlementStatus(voteId: number, token: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.token, token), eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return Boolean(result.length);
}

// TODO: can this be merged into getVoteData()?
export async function getVoteSecretStatus(voteId: number) {
  const result = await db.select({ isSecret: voteData.isSecret }).from(voteData).where(eq(voteData.id, voteId));
  const { isSecret } = result[0];
  return isSecret;
}

// set hasVoted property for user
export async function setUserVoteStatus(voteId: number, userId: string) {
  await db
    .update(userVotes)
    .set({ hasVoted: true })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}

// vote states (has voted/not voted) for all users in a vote (anonymously)
export async function getUserVoteStates(voteId: number) {
  const result = await db.select({ hasVoted: userVotes.hasVoted }).from(userVotes).where(eq(userVotes.voteId, voteId));
  return result;
}

// get vote metadata to gather and format results
export async function getVoteResultsMeta(voteId: number) {
  const result = await db.select().from(voteData).where(eq(voteData.id, voteId));
  return result[0];
}

// returns the raw results of a normal vote
export async function getNormalVoteResults(voteId: number) {
  const result = await db
    .select()
    .from(normalVotes)
    .where(eq(normalVotes.voteId, voteId))
    .orderBy(asc(normalVotes.userId));
  return result;
}

// returns the raw results of a person vote
export async function getPersonVoteResults(voteId: number) {
  const result = await db
    .select()
    .from(personVotes)
    .where(eq(personVotes.voteId, voteId))
    .orderBy(asc(personVotes.userId));
  return result;
}

// returns the people who did not vote before the vote was ended
export async function getAutoAbstainVoters(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId })
    .from(userVotes)
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true), eq(userVotes.hasVoted, false)));
  return result.map(({ userId }) => userId);
}

// get list of candidates to vote for
export async function getCandidates(voteId: number) {
  const result = await db
    .select({ candidate: voteCandidates.candidate })
    .from(voteCandidates)
    .where(eq(voteCandidates.voteId, voteId))
    .orderBy(voteCandidates.candidate);
  return result.map(({ candidate }) => candidate);
}

export async function getPeopleNotVoted(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId })
    .from(userVotes)
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true), eq(userVotes.hasVoted, false)));
  return result;
}

// add vote rows for the people who have not voted
export async function enterPersonAutoAbstain(voteId: number, userId: string | null) {
  const vote: typeof personVotes.$inferInsert = {
    userId,
    voteId,
    vote0: null,
    vote1: null,
    vote2: null,
  };

  await db.insert(personVotes).values(vote);
}

// add vote rows for the people who have not voted
export async function enterNormalAutoAbstain(voteId: number, userId: string | null) {
  const vote: typeof normalVotes.$inferInsert = {
    userId,
    voteId,
    abstain: true,
  };

  await db.insert(normalVotes).values(vote);
}

// allow the given person to vote in the given vote
export async function setEntitlement(voteId: number, userId: string) {
  await db
    .update(userVotes)
    .set({ isEntitled: true })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}

// get all people who are allowed to vote in the given vote
export async function getEntitledPeople(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId })
    .from(userVotes)
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)))
    .orderBy(asc(userVotes.userId));
  return result.map(({ userId }) => userId);
}
