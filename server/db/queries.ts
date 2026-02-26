import { type SQL, and, between, desc, eq, inArray, isNotNull, isNull, like, or } from 'drizzle-orm';
import {
  users,
  voteCandidates,
  voteIgnores,
  voteNormalBallots,
  voteParticipants,
  votePersonBallots,
  votes,
} from './schema';
import type { VoteMeta } from '#shared/types/vote';
import { alias } from 'drizzle-orm/sqlite-core';
import { dayInMs } from '#server/variables/time';
import { db } from './db';

// has person x voted?
export async function getUserVoteStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(voteParticipants)
    .innerJoin(users, eq(voteParticipants.userId, users.id))
    .where(
      and(eq(users.emailHash, emailHash), eq(voteParticipants.voteId, voteId), eq(voteParticipants.hasVoted, true)),
    );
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
  const filters: SQL[] = [eq(votes.isDeleted, false), eq(votes.isPublished, true)];
  if (searchText) filters.push(like(votes.title, `%${searchText.toLowerCase()}%`));
  if (board) filters.push(eq(votes.board, board));
  if (date) {
    const currentDay = new Date(date).setHours(0, 0, 0, 0);
    const nextDay = currentDay + dayInMs;
    filters.push(between(votes.createdAt, currentDay / 1000, nextDay / 1000));
  }

  // votes that the user created
  const userIsCreator = db
    .select({ id: votes.id })
    .from(votes)
    .innerJoin(users, eq(users.id, votes.createdBy))
    .where(myVotes && emailHash ? eq(users.emailHash, emailHash) : undefined)
    .as('user_is_creator');

  // votes where the user was entitled to vote
  const userIsEntitled = db
    .select({ id: voteParticipants.voteId })
    .from(voteParticipants)
    .innerJoin(users, eq(users.id, voteParticipants.userId))
    .where(
      myVotes && emailHash ? and(eq(users.emailHash, emailHash), eq(voteParticipants.isEntitled, true)) : undefined,
    )
    .as('user_is_entitled');

  // votes that the user created OR was entitled to vote in
  const userQuery = db
    .select()
    .from(userIsEntitled)
    .fullJoin(userIsCreator, eq(userIsEntitled.id, userIsCreator.id))
    .as('user_query');

  const result = await db
    .selectDistinct({
      id: votes.id,
      title: votes.title,
      board: votes.board,
      timestamp: votes.createdAt,
    })
    .from(votes)
    .innerJoin(userQuery, or(eq(userQuery.user_is_creator.id, votes.id), eq(userQuery.user_is_entitled.id, votes.id)))
    .where(and(...filters))
    .orderBy(desc(votes.createdAt));
  return result;
}

export async function getUserExistsForVote(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(voteParticipants)
    .innerJoin(users, eq(voteParticipants.userId, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(voteParticipants.voteId, voteId)));

  return Boolean(result.length);
}

// whether a user has created a vote and is therefore authorised to edit it
// checks whether the vote with the given voteId was created by the user the given userId belongs to
export async function getUserVoteCreatorStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(votes)
    .innerJoin(users, eq(votes.createdBy, users.id))
    .where(and(eq(users.emailHash, emailHash), eq(votes.id, voteId)));
  return Boolean(result.length);
}

// get connected userIds
export async function getConnectedUsers(voteId: number) {
  const result = await db
    .select({ userPublicId: voteParticipants.userId, isEntitled: voteParticipants.isEntitled })
    .from(voteParticipants)
    .where(eq(voteParticipants.voteId, voteId));
  return result;
}

// whether a user is allowed to participate in a vote
export async function getUserEntitlementStatus(voteId: number, emailHash: string) {
  const result = await db
    .select()
    .from(voteParticipants)
    .innerJoin(users, eq(voteParticipants.userId, users.id))
    .where(
      and(eq(users.emailHash, emailHash), eq(voteParticipants.voteId, voteId), eq(voteParticipants.isEntitled, true)),
    );
  return Boolean(result.length);
}

// vote states (has voted/not voted) for all users in a vote (anonymously)
export async function getUserVoteStates(voteId: number) {
  const result = await db
    .select({ hasVoted: voteParticipants.hasVoted })
    .from(voteParticipants)
    .where(and(eq(voteParticipants.voteId, voteId), eq(voteParticipants.isEntitled, true)));
  return result;
}

// get vote metadata
export async function getVoteMeta(voteId: number): Promise<VoteMeta | undefined> {
  const result = await db.select().from(votes).where(eq(votes.id, voteId));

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
      agree: voteNormalBallots.agree,
      disagree: voteNormalBallots.disagree,
      abstain: voteNormalBallots.abstain,
    })
    .from(voteNormalBallots)
    .leftJoin(users, and(eq(voteNormalBallots.userId, users.id), isNotNull(voteNormalBallots.userId)))
    .where(eq(voteNormalBallots.voteId, voteId))
    .orderBy(voteNormalBallots.id);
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
    .from(votePersonBallots)
    .leftJoin(vc0, eq(votePersonBallots.vote0, vc0.id))
    .leftJoin(vc1, eq(votePersonBallots.vote1, vc1.id))
    .leftJoin(vc2, eq(votePersonBallots.vote2, vc2.id))
    .leftJoin(users, and(eq(votePersonBallots.userId, users.id), isNotNull(votePersonBallots.userId)))
    .where(eq(votePersonBallots.voteId, voteId))
    .orderBy(votePersonBallots.id);
  return result;
}

// returns the people who did not vote before the vote was ended
export async function getAutoAbstainVoters(voteId: number) {
  const result = await db
    .select({ userId: voteParticipants.userId })
    .from(voteParticipants)
    .where(
      and(
        eq(voteParticipants.voteId, voteId),
        eq(voteParticipants.isEntitled, true),
        eq(voteParticipants.hasVoted, false),
      ),
    );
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
    .select({ userPublicId: voteParticipants.userId })
    .from(voteParticipants)
    .where(and(eq(voteParticipants.voteId, voteId), eq(voteParticipants.isEntitled, true)));
  return result;
}

export async function getNotificationEvent(userId: string) {
  // (votes that the user created AND not closed) OR
  // ((votes that the user can vote in AND has not voted AND the vote has not been closed yet) AND
  // (user has not ignored the vote))
  const result = await db
    .select({
      voteId: votes.id,
      title: votes.title,
      board: votes.board,
      hasStarted: votes.hasStarted,
      isClosed: votes.isClosed,
      isPublished: votes.isPublished,
      isEntitled: voteParticipants.isEntitled,
      hasVoted: voteParticipants.hasVoted,
    })
    .from(voteParticipants)
    .fullJoin(votes, eq(votes.id, voteParticipants.voteId))
    .innerJoin(users, or(eq(users.id, voteParticipants.userId), eq(users.id, votes.createdBy)))
    .leftJoin(voteIgnores, and(eq(voteIgnores.userId, users.id), eq(voteIgnores.voteId, votes.id)))
    .where(
      and(
        eq(votes.isDeleted, false),
        eq(users.id, userId),
        or(
          and(eq(votes.createdBy, userId), eq(votes.isPublished, false)),
          and(eq(voteParticipants.isEntitled, true), eq(voteParticipants.hasVoted, false), eq(votes.isClosed, false)),
        ),
        isNull(voteIgnores.voteId),
      ),
    )
    .groupBy(votes.id)
    .orderBy(votes.id);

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
  const result = await db.select({ isJoinEnabled: votes.isJoinEnabled }).from(votes).where(eq(votes.id, voteId));
  return result.at(0)?.isJoinEnabled;
}
