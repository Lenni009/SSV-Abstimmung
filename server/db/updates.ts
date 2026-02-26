import { and, eq } from 'drizzle-orm';
import { userVotes, users, voteData } from './schema';
import { db } from './db';

export async function toggleVoteJoin(voteId: number, newIsJoinEnabled: boolean) {
  const result = await db
    .update(voteData)
    .set({ isJoinEnabled: newIsJoinEnabled })
    .where(eq(voteData.id, voteId))
    .returning({ isJoinEnabled: voteData.isJoinEnabled });
  return result.at(0)?.isJoinEnabled;
}

export async function changeUserName(newName: string | null, emailHash: string) {
  const result = await db
    .update(users)
    .set({ customName: newName, changedAt: Math.floor(Date.now() / 1000) })
    .where(eq(users.emailHash, emailHash))
    .returning({ customName: users.customName, userName: users.userName, changedAt: users.changedAt });
  return result.at(0);
}

export async function markVoteAsDeleted(voteId: number) {
  await db.update(voteData).set({ isDeleted: true }).where(eq(voteData.id, voteId));
}

export async function publishVote(voteId: number) {
  await db.update(voteData).set({ isPublished: true }).where(eq(voteData.id, voteId));
}

// closes a vote
export async function closeVote(voteId: number) {
  await db.update(voteData).set({ isClosed: true }).where(eq(voteData.id, voteId));
}

// starts a vote by setting `hasStarted` to true
export async function startVote(voteId: number) {
  await db.update(voteData).set({ hasStarted: true }).where(eq(voteData.id, voteId));
}

// block/unblock a user from a vote
export async function setEntitlementStatus(voteId: number, userId: string, newEntitlementStatus: boolean) {
  const result = await db
    .update(userVotes)
    .set({ isEntitled: newEntitlementStatus })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)))
    .returning({ isEntitled: userVotes.isEntitled });
  return Boolean(result.at(0)?.isEntitled);
}

// set hasVoted property for user
export async function setUserVoteStatus(voteId: number, userId: string) {
  await db
    .update(userVotes)
    .set({ hasVoted: true })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}
