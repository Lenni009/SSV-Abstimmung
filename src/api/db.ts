import * as schema from './db/schema';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { and, eq } from 'drizzle-orm';
import { voteData, normalVotes, personVotes, voteCandidates, users, userVotes } from './db/schema';
import type { PersonVoteSubmission, VoteCreationRequest, VoteSubmission } from '../shared/types/contracts';

const db = drizzle({ connection: process.env.DB_FILE_NAME ?? '', casing: 'snake_case', schema });

async function enterVoteCreationData(data: VoteCreationRequest, userId: string) {
  const vote: typeof voteData.$inferInsert = {
    title: data.title,
    board: data.board,
    isPersonVote: Number(data.isPersonVote),
    isSecret: Number(data.isSecret),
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
  if (Array.isArray(data.candidates)) {
    enterPersonVoteCandidates(voteId, data.candidates);
  }
  return voteId;
}

// yes/no/abstain
export async function addBallot(data: VoteSubmission, userId: string) {
  const isOpen = await getVoteOpenStatus(data.voteId);
  if (!isOpen) return false;
  const vote: typeof normalVotes.$inferInsert = {
    userId: userId,
    voteId: data.voteId,
    agree: Number(data.isAgree),
    disagree: Number(data.isDisagree),
    abstain: Number(data.isAbstain),
  };

  await db.insert(normalVotes).values(vote);
  console.log('New ballot cast!');
  return true;
}

// person1,person1,person2
export async function addPersonBallot(data: PersonVoteSubmission, userId: string) {
  const isOpen = await getVoteOpenStatus(data.voteId);
  if (!isOpen) return false;
  const vote: typeof personVotes.$inferInsert = {
    userId: userId,
    voteId: data.voteId,
    vote0: data.votes[0],
    vote1: data.votes[1],
    vote2: data.votes[2],
  };

  await db.insert(personVotes).values(vote);
  console.log('New ballot cast!');
  return true;
}

// has person x voted?
export async function getVoteStatus(voteId: number, userId: string) {
  const tableToSearch = await getVoteTable(voteId);

  const personBallot = await db
    .select()
    .from(tableToSearch)
    .where(and(eq(tableToSearch.voteId, voteId), eq(tableToSearch.userId, userId)));
  console.log('The person has voted as follows:', personBallot);
  return personBallot;
}

// results of vote x
export async function getVoteResults(voteId: number) {
  const isOpen = await getVoteOpenStatus(voteId);
  const result = await db.select({ isSecret: voteData.isSecret }).from(voteData).where(eq(voteData.id, voteId));
  const { isSecret } = result[0];
  if (isOpen && isSecret) return false;
  const tableToSearch = await getVoteTable(voteId);

  // TODO: this is probably better done using JOIN
  const voteResults = await db.select().from(tableToSearch).where(eq(tableToSearch.voteId, voteId));
  console.log('The results are:', voteResults);
  return voteResults;
}

export async function closeVote(voteId: number) {
  await db
    .update(voteData)
    .set({ isClosed: Number(true) })
    .where(eq(voteData.id, voteId));
}

// whether a vote is open or closed
async function getVoteOpenStatus(voteId: number) {
  const result = await db.select({ isVoteOpen: voteData.isClosed }).from(voteData).where(eq(voteData.id, voteId));
  const { isVoteOpen } = result[0];
  console.log(`Vote ${voteId} is currently ${isVoteOpen ? 'open' : 'closed'}`);
  return isVoteOpen;
}

// find out in which table a specific vote is
// TODO: replace this with JOIN functions in the respective queries
async function getVoteTable(voteId: number) {
  const result = await db.select({ isPersonVote: voteData.isPersonVote }).from(voteData).where(eq(voteData.id, voteId));
  const { isPersonVote } = result[0];
  console.log(`Vote ${voteId} is${isPersonVote ? '' : ' not'} a person vote!`);

  const tableToSearch = isPersonVote ? personVotes : normalVotes;
  return tableToSearch;
}

// store user access token
export async function storeToken(userNameHash: string, token: string) {
  const userObj = {
    userId: userNameHash,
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

// get metadata for closed votes
export async function getClosedVotes() {
  const result = await db
    .select({
      id: voteData.id,
      title: voteData.title,
      board: voteData.board,
      timestamp: voteData.createdAt,
      user: voteData.createdBy,
    })
    .from(voteData)
    .where(eq(voteData.isClosed, Number(true)));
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
  const result = await db
    .update(voteData)
    .set({ hasStarted: Number(true) })
    .where(eq(voteData.id, voteId));
  return result;
}

// whether a user has created a vote and is therefore authorised to edit it
// checks whether the vote with the given voteId was created by the user the given token belongs to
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
      set: { isConnected: Number(true) },
    });
}

// when user leaves vote lobby
export async function disconnectUser(voteId: number, token: string) {
  const userId = await getUserIdFromToken(token);
  await db
    .update(userVotes)
    .set({ isConnected: Number(false) })
    .where(and(eq(userVotes.id, voteId), eq(userVotes.userId, userId)));
}

// get connected userIds
export async function getConnectedUsers(voteId: number) {
  const result = await db
    .select({ userId: userVotes.userId, isBlocked: userVotes.isBlocked })
    .from(userVotes)
    .where(and(eq(userVotes.isConnected, Number(true)), eq(userVotes.voteId, voteId)));
  return result;
}

// block/unblock a user from a vote
export async function setBlockStatus(voteId: number, userId: string, blockStatus: boolean) {
  await db
    .update(userVotes)
    .set({ isBlocked: Number(blockStatus) })
    .where(and(eq(userVotes.voteId, voteId), eq(userVotes.userId, userId)));
}
