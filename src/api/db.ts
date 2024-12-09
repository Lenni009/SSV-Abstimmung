import path from 'node:path';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import { and, eq } from 'drizzle-orm';
import { voteData, normalVotes, personVotes } from './db/schema';
import type { PersonVoteSubmission, VoteCreationRequest, VoteSubmission } from '../shared/types/contracts';

const sqlite = new Database(path.join(process.cwd(), process.env.DB_FILE_NAME ?? ''));
const db = drizzle({ client: sqlite, casing: 'snake_case' });

export async function createVote(data: VoteCreationRequest) {
  const vote: typeof voteData.$inferInsert = {
    voteId: Math.random().toString(),
    title: data.title,
    isPersonVote: Number(data.isPersonVote),
    isSecret: Number(data.isSecret),
    isClosed: Number(false),
    creationDate: Date.now(),
  };

  await db.insert(voteData).values(vote);
  const { voteId } = vote;
  console.log('New vote created! The id is: ', voteId);
  return voteId;
}

// yes/no/abstain
export async function addBallot(data: VoteSubmission) {
  const isOpen = await getVoteOpenStatus(data.voteId);
  if (!isOpen) return false;
  const vote: typeof normalVotes.$inferInsert = {
    userId: data.userId,
    voteId: data.voteId,
    agree: Number(data.isAgree),
    disagree: Number(data.isDisagree),
    abstain: Number(data.isAbstinence),
  };

  await db.insert(normalVotes).values(vote);
  console.log('New ballot cast!');
  return true;
}

// person1,person1,person2
export async function addPersonBallot(data: PersonVoteSubmission) {
  const isOpen = await getVoteOpenStatus(data.voteId);
  if (!isOpen) return false;
  const vote: typeof personVotes.$inferInsert = {
    userId: data.userId,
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
export async function getVoteStatus(voteId: string, userId: string) {
  const tableToSearch = await getVoteTable(voteId);

  const personBallot = await db
    .select()
    .from(tableToSearch)
    .where(and(eq(tableToSearch.voteId, voteId), eq(tableToSearch.userId, userId)));
  console.log('The person has voted as follows:', personBallot);
  return personBallot;
}

// results of vote x
export async function getVoteResults(voteId: string) {
  const isOpen = await getVoteOpenStatus(voteId);
  const result = await db.select({ isSecret: voteData.isSecret }).from(voteData).where(eq(voteData.voteId, voteId));
  const { isSecret } = result[0];
  if (isOpen && isSecret) return false;
  const tableToSearch = await getVoteTable(voteId);

  const voteResults = await db.select().from(tableToSearch).where(eq(tableToSearch.voteId, voteId));
  console.log('The results are:', voteResults);
  return voteResults;
}

export async function closeVote(voteId: string) {
  await db
    .update(voteData)
    .set({
      isClosed: Number(true),
    })
    .where(eq(voteData.voteId, voteId));
  console.log('Vote closed!');
}

async function getVoteOpenStatus(voteId: string) {
  const result = await db.select({ isVoteOpen: voteData.isClosed }).from(voteData).where(eq(voteData.voteId, voteId));
  const { isVoteOpen } = result[0];
  console.log(`Vote ${voteId} is currently ${isVoteOpen ? 'open' : 'closed'}`);
  return isVoteOpen;
}

// find out in which table a specific vote is
async function getVoteTable(voteId: string) {
  const result = await db
    .select({ isPersonVote: voteData.isPersonVote })
    .from(voteData)
    .where(eq(voteData.voteId, voteId));
  const { isPersonVote } = result[0];
  console.log(`Vote ${voteId} is${isPersonVote ? '' : ' not'} a person vote!`);

  const tableToSearch = isPersonVote ? personVotes : normalVotes;
  return tableToSearch;
}
