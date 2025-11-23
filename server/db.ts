import * as schema from './db/schema';
import { drizzle } from 'drizzle-orm/libsql';
import { and, between, or, desc, eq, like, isNotNull, type SQL, inArray, isNull, getTableColumns } from 'drizzle-orm';
import { voteData, normalVotes, personVotes, voteCandidates, users, userVotes, ignoredVotes } from './db/schema';
import type { PersonVoteSubmission, VoteCreationRequest, NormalVoteSubmission, VoteData } from '../shared/types/vote';
import { invertedVoteOptions } from '#shared/variables/voteOptions';
import { dayInMs } from '#shared/variables/time';
import type { ConnectedUser, UserPublicId } from '#shared/types/user';
import { v7 as uuidv7 } from 'uuid';
import { alias } from 'drizzle-orm/sqlite-core';

export const db = drizzle({ connection: process.env.DB_FILE_NAME ?? '', casing: 'snake_case', schema });

async function enterVoteCreationData(data: VoteCreationRequest, userId: string) {
  const vote: typeof voteData.$inferInsert = {
    title: data.title,
    description: data.description,
    board: data.board,
    isPersonVote: data.isPersonVote,
    isSecret: data.isSecret,
    createdBy: userId,
  };

  const queryResponse = (await db.insert(voteData).values(vote).returning({ voteId: voteData.id })).at(0);
  return queryResponse?.voteId ?? 0;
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
  const voteString = invertedVoteOptions[data.vote] ?? '';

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
export async function getUserVoteStatus(voteId: number, userId: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.userId, userId), eq(userVotes.voteId, voteId), eq(userVotes.hasVoted, true)));
  return Boolean(result.length);
}

// closes a vote
export async function closeVote(voteId: number) {
  await db.update(voteData).set({ isClosed: true }).where(eq(voteData.id, voteId));
}

// status flags of the vote (started, closed, deleted)
export async function getVoteActiveStatus(voteId: number) {
  const result = await db
    .select({ hasStarted: voteData.hasStarted, isClosed: voteData.isClosed, isDeleted: voteData.isDeleted })
    .from(voteData)
    .where(and(eq(voteData.id, voteId)));
  return result.at(0);
}

// store user name and unique hash
export async function storeUser(userName: string, userId: string) {
  const userObj = {
    id: uuidv7(),
    userId,
    userName,
  };
  await db.insert(users).values(userObj).onConflictDoNothing();
}

export async function getUserIdFromPublicId(userPublicId: UserPublicId) {
  const result = await db.select({ userId: users.userId }).from(users).where(eq(users.id, userPublicId));
  return result.at(0)?.userId;
}

// get metadata for closed votes, optionally with filters applied
export async function getClosedVotes(
  searchText?: string,
  board?: string,
  date?: number,
  myVotes?: boolean,
  userId?: string
) {
  const filters: SQL[] = [eq(voteData.isClosed, true), eq(voteData.isDeleted, false)];
  if (searchText) filters.push(like(voteData.title, `%${searchText.toLowerCase()}%`));
  if (board) filters.push(eq(voteData.board, board));
  if (date) {
    const currentDay = new Date(date).setHours(0, 0, 0, 0);
    const nextDay = currentDay + dayInMs;
    filters.push(between(voteData.createdAt, currentDay / 1000, nextDay / 1000));
  }

  // votes that the user created
  const userIsCreator = db
    .select({ id: voteData.id })
    .from(voteData)
    .innerJoin(users, eq(users.userId, voteData.createdBy))
    .where(myVotes && userId ? eq(users.userId, userId) : undefined)
    .as('user_is_creator');

  // votes where the user was entitled to vote
  const userIsEntitled = db
    .select({ id: userVotes.voteId })
    .from(userVotes)
    .innerJoin(users, eq(users.userId, userVotes.userId))
    .where(myVotes && userId ? and(eq(users.userId, userId), eq(userVotes.isEntitled, true)) : undefined)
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

// get block status for a user on a specific vote
export async function getUserBlockStatus(voteId: number, userId: string) {
  const result = await db
    .select({ isBlocked: userVotes.isBlocked })
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.userId, userId), eq(userVotes.voteId, voteId)));

  const isBlocked = Boolean(result.at(0)?.isBlocked);
  return isBlocked;
}

export async function getUserExistsForVote(voteId: number, userId: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.userId, userId), eq(userVotes.voteId, voteId)));

  return Boolean(result.length);
}

// starts a vote by setting `hasStarted` to true
export async function startVote(voteId: number) {
  await db.update(voteData).set({ hasStarted: true }).where(eq(voteData.id, voteId));
}

// whether a user has created a vote and is therefore authorised to edit it
// checks whether the vote with the given voteId was created by the user the given userId belongs to
export async function getUserVoteCreatorStatus(voteId: number, userId: string) {
  const result = await db
    .select()
    .from(voteData)
    .innerJoin(users, eq(voteData.createdBy, users.userId))
    .where(and(eq(users.userId, userId), eq(voteData.id, voteId)));
  return Boolean(result.length);
}

// when user enters vote lobby
export async function connectUser(voteId: number, userId: string) {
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
export async function disconnectUser(voteId: number, userId: string) {
  await db
    .update(userVotes)
    .set({ isConnected: false })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}

// get connected userIds
export async function getConnectedUsers(voteId: number) {
  const result: ConnectedUser[] = await db
    .select({ userId: users.userId, userPublicId: users.id, isBlocked: userVotes.isBlocked })
    .from(userVotes)
    .innerJoin(users, eq(users.userId, userVotes.userId))
    .where(and(eq(userVotes.isConnected, true), eq(userVotes.voteId, voteId)));
  return result;
}

// block/unblock a user from a vote
export async function setBlockStatus(voteId: number, userId: string, newBlockStatus: boolean) {
  const result = await db
    .update(userVotes)
    .set({ isBlocked: newBlockStatus })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)))
    .returning({ isBlocked: userVotes.isBlocked });
  return result.at(0)?.isBlocked;
}

// whether a user is allowed to participate in a vote
export async function getUserVoteEntitlementStatus(voteId: number, userId: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.userId))
    .where(and(eq(users.userId, userId), eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return Boolean(result.length);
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
  const result = await db
    .select({ hasVoted: userVotes.hasVoted })
    .from(userVotes)
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return result;
}

// get vote metadata
export async function getVoteMeta(voteId: number): Promise<VoteData | undefined> {
  const result = await db
    .select()
    .from(voteData)
    .innerJoin(users, eq(users.userId, voteData.createdBy))
    .where(eq(voteData.id, voteId));

  // TS is stupid and cannot properly infer the types, so I have to assemble the combined object myself
  const firstResultRow = result.at(0);
  if (!firstResultRow) return;

  const {
    vote_data: { isDeleted, ...voteDataResult },
    users: userResults,
  } = firstResultRow;

  return {
    ...voteDataResult,
    createdBy: {
      userPublicId: userResults.id,
    },
  };
}

// returns the raw results of a normal vote
export async function getNormalVoteResults(voteId: number) {
  const result = await db
    .select({
      userId: users.userId,
      userPublicId: users.id,
      agree: normalVotes.agree,
      disagree: normalVotes.disagree,
      abstain: normalVotes.abstain,
    })
    .from(normalVotes)
    .leftJoin(users, and(eq(normalVotes.userId, users.userId), isNotNull(normalVotes.userId)))
    .where(eq(normalVotes.voteId, voteId));
  return result;
}

// returns the raw results of a person vote
export async function getPersonVoteResults(voteId: number) {
  // alias stuff generated by GPT
  const vc0 = alias(voteCandidates, 'vc0');
  const vc1 = alias(voteCandidates, 'vc1');
  const vc2 = alias(voteCandidates, 'vc2');

  const result = await db
    .select({
      userPublicId: users.id,
      userId: users.userId,
      vote0: vc0.candidate,
      vote1: vc1.candidate,
      vote2: vc2.candidate,
    })
    .from(personVotes)
    .leftJoin(vc0, eq(personVotes.vote0, vc0.id))
    .leftJoin(vc1, eq(personVotes.vote1, vc1.id))
    .leftJoin(vc2, eq(personVotes.vote2, vc2.id))
    .leftJoin(users, and(eq(personVotes.userId, users.userId), isNotNull(personVotes.userId)))

    .where(eq(personVotes.voteId, voteId));
  return result;
}

// returns the people who did not vote before the vote was ended
export async function getAutoAbstainVoters(voteId: number) {
  const result = await db
    .select({ userId: users.userId })
    .from(userVotes)
    .innerJoin(users, eq(users.userId, userVotes.userId))
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true), eq(userVotes.hasVoted, false)));
  return result;
}

// get list of candidates to vote for
export async function getCandidates(voteId: number) {
  const result = await db
    .select({ id: voteCandidates.id, name: voteCandidates.candidate })
    .from(voteCandidates)
    .where(eq(voteCandidates.voteId, voteId));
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
    .select({ userPublicId: users.id })
    .from(userVotes)
    .innerJoin(users, eq(users.userId, userVotes.userId))
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return result;
}

export async function getNotificationEvent(userId: string) {
  // (votes that the user created AND not closed) OR (votes that the user can vote in AND has not voted AND the vote has not been closed yet) AND (user has not ignored the vote)
  const result = await db
    .select({
      voteId: voteData.id,
      hasStarted: voteData.hasStarted,
      isEntitled: userVotes.isEntitled,
      hasVoted: userVotes.hasVoted,
    })
    .from(userVotes)
    .fullJoin(voteData, eq(voteData.id, userVotes.voteId))
    .innerJoin(users, or(eq(users.userId, userVotes.userId), eq(users.userId, voteData.createdBy)))
    .leftJoin(ignoredVotes, and(eq(ignoredVotes.userId, users.userId), eq(ignoredVotes.voteId, voteData.id)))
    .where(
      and(
        eq(voteData.isDeleted, false),
        eq(users.userId, userId),
        or(
          and(eq(voteData.createdBy, userId), eq(voteData.isClosed, false)),
          and(eq(userVotes.isEntitled, true), eq(userVotes.hasVoted, false), eq(voteData.isClosed, false))
        ),
        isNull(ignoredVotes.voteId)
      )
    )
    .groupBy(voteData.id)
    .orderBy(voteData.id);

  return result;
}

export async function getUserNameData(userId: string) {
  const result = await db
    .select({ userName: users.userName, customName: users.customName, changedAt: users.changedAt })
    .from(users)
    .where(eq(users.userId, userId));
  return result.at(0);
}

export async function getPreferredUserNames(userPublicIds: string[]) {
  const result = await db.select().from(users).where(inArray(users.id, userPublicIds));
  return result;
}

export async function getVoteJoinStatus(voteId: number) {
  const result = await db
    .select({ isJoinEnabled: voteData.isJoinEnabled })
    .from(voteData)
    .where(eq(voteData.id, voteId));
  return result.at(0)?.isJoinEnabled;
}

export async function toggleVoteJoin(voteId: number, newIsJoinEnabled: boolean) {
  const result = await db
    .update(voteData)
    .set({ isJoinEnabled: newIsJoinEnabled })
    .where(eq(voteData.id, voteId))
    .returning({ isJoinEnabled: voteData.isJoinEnabled });
  return result.at(0)?.isJoinEnabled;
}

export async function changeUserName(newName: string | null, userId: string) {
  const result = await db
    .update(users)
    .set({ customName: newName, changedAt: Math.floor(Date.now() / 1000) })
    .where(eq(users.userId, userId))
    .returning({ customName: users.customName, userName: users.userName, changedAt: users.changedAt });
  return result.at(0);
}

export async function ignoreVote(userId: string, voteId: number) {
  await db.insert(ignoredVotes).values({ userId, voteId }).onConflictDoNothing();
}

export async function markVoteAsDeleted(voteId: number) {
  await db.update(voteData).set({ isDeleted: true }).where(eq(voteData.id, voteId));
}
