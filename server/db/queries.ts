import { type SQL, and, between, desc, eq, inArray, isNotNull, isNull, like, or } from 'drizzle-orm';
import { ignoredVotes, normalVotes, personVotes, userVotes, users, voteCandidates, voteData } from './schema';
import type { VoteMeta } from '#shared/types/vote';
import { alias } from 'drizzle-orm/sqlite-core';
import { dayInMs } from '#server/variables/time';
import { db } from './db';

// has person x voted?
export async function getUserVoteStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(userVotes.voteId, voteId), eq(userVotes.hasVoted, true)));
  return Boolean(result.length);
}

export async function getUserIdFromEmailHash(emailHash: string) {
  const result = await db.select({ userId: users.id }).from(users).where(eq(users.emailHash, emailHash));
  return result.at(0)?.userId;
}

// get metadata for closed votes, optionally with filters applied
export async function getClosedVotes(
  searchText: string,
  board: string,
  date: number,
  myVotes: boolean,
  emailHash: string,
) {
  const filters: SQL[] = [eq(voteData.isDeleted, false), eq(voteData.isPublished, true)];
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
    .innerJoin(users, eq(users.id, voteData.createdBy))
    .where(myVotes && emailHash ? eq(users.emailHash, emailHash) : undefined)
    .as('user_is_creator');

  // votes where the user was entitled to vote
  const userIsEntitled = db
    .select({ id: userVotes.voteId })
    .from(userVotes)
    .innerJoin(users, eq(users.id, userVotes.userId))
    .where(myVotes && emailHash ? and(eq(users.emailHash, emailHash), eq(userVotes.isEntitled, true)) : undefined)
    .as('user_is_entitled');

  // votes that the user created OR was entitled to vote in
  const userQuery = db
    .select()
    .from(userIsEntitled)
    .fullJoin(userIsCreator, eq(userIsEntitled.id, userIsCreator.id))
    .as('user_query');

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
      or(eq(userQuery.user_is_creator.id, voteData.id), eq(userQuery.user_is_entitled.id, voteData.id)),
    )
    .where(and(...filters))
    .orderBy(desc(voteData.createdAt));
  return result;
}

export async function getUserExistsForVote(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(userVotes.voteId, voteId)));

  return Boolean(result.length);
}

// whether a user has created a vote and is therefore authorised to edit it
// checks whether the vote with the given voteId was created by the user the given userId belongs to
export async function getUserVoteCreatorStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(voteData)
    .innerJoin(users, eq(voteData.createdBy, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(voteData.id, voteId)));
  return Boolean(result.length);
}

// get connected userIds
export async function getConnectedUsers(voteId: number) {
  const result = await db
    .select({ userPublicId: userVotes.userId, isEntitled: userVotes.isEntitled })
    .from(userVotes)
    .where(eq(userVotes.voteId, voteId));
  return result;
}

// whether a user is allowed to participate in a vote
export async function getUserEntitlementStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(userVotes)
    .innerJoin(users, eq(userVotes.userId, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return Boolean(result.length);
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
export async function getVoteMeta(voteId: number): Promise<VoteMeta | undefined> {
  const result = await db.select().from(voteData).where(eq(voteData.id, voteId));

  // TS is stupid and cannot properly infer the types, so I have to assemble the combined object myself
  const firstResultRow = result.at(0);
  if (!firstResultRow) return;

  return {
    ...firstResultRow,
    createdBy: {
      userPublicId: firstResultRow.createdBy,
    },
  };
}

// returns the raw results of a normal vote
export async function getNormalVoteResults(voteId: number) {
  const result = await db
    .select({
      userId: users.emailHash,
      userPublicId: users.id,
      agree: normalVotes.agree,
      disagree: normalVotes.disagree,
      abstain: normalVotes.abstain,
    })
    .from(normalVotes)
    .leftJoin(users, and(eq(normalVotes.userId, users.id), isNotNull(normalVotes.userId)))
    .where(eq(normalVotes.voteId, voteId))
    .orderBy(normalVotes.id);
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
      userId: users.emailHash,
      vote0: vc0.candidate,
      vote1: vc1.candidate,
      vote2: vc2.candidate,
    })
    .from(personVotes)
    .leftJoin(vc0, eq(personVotes.vote0, vc0.id))
    .leftJoin(vc1, eq(personVotes.vote1, vc1.id))
    .leftJoin(vc2, eq(personVotes.vote2, vc2.id))
    .leftJoin(users, and(eq(personVotes.userId, users.id), isNotNull(personVotes.userId)))
    .where(eq(personVotes.voteId, voteId))
    .orderBy(personVotes.id);
  return result;
}

// returns the people who did not vote before the vote was ended
export async function getAutoAbstainVoters(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId })
    .from(userVotes)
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

// get all people who are allowed to vote in the given vote
export async function getEntitledPeople(voteId: number) {
  const result = await db
    .select({ userPublicId: userVotes.userId })
    .from(userVotes)
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.isEntitled, true)));
  return result;
}

export async function getNotificationEvent(userId: string) {
  // (votes that the user created AND not closed) OR
  // ((votes that the user can vote in AND has not voted AND the vote has not been closed yet) AND
  // (user has not ignored the vote))
  const result = await db
    .select({
      voteId: voteData.id,
      title: voteData.title,
      board: voteData.board,
      hasStarted: voteData.hasStarted,
      isClosed: voteData.isClosed,
      isPublished: voteData.isPublished,
      isEntitled: userVotes.isEntitled,
      hasVoted: userVotes.hasVoted,
    })
    .from(userVotes)
    .fullJoin(voteData, eq(voteData.id, userVotes.voteId))
    .innerJoin(users, or(eq(users.id, userVotes.userId), eq(users.id, voteData.createdBy)))
    .leftJoin(ignoredVotes, and(eq(ignoredVotes.userId, users.id), eq(ignoredVotes.voteId, voteData.id)))
    .where(
      and(
        eq(voteData.isDeleted, false),
        eq(users.id, userId),
        or(
          and(eq(voteData.createdBy, userId), eq(voteData.isPublished, false)),
          and(eq(userVotes.isEntitled, true), eq(userVotes.hasVoted, false), eq(voteData.isClosed, false)),
        ),
        isNull(ignoredVotes.voteId),
      ),
    )
    .groupBy(voteData.id)
    .orderBy(voteData.id);

  return result;
}

export async function getUserNameData(emailHash: string) {
  const result = await db
    .select({ userName: users.userName, customName: users.customName, changedAt: users.changedAt })
    .from(users)
    .where(eq(users.emailHash, emailHash));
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
