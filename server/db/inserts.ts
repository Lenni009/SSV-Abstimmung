import type { NormalVoteSubmission, PersonVoteSubmission, VoteCreationRequest } from '#shared/types/vote';
import { ignoredVotes, normalVotes, personVotes, userVotes, users, voteCandidates, voteData } from './schema';
import { db } from './db';
import { invertedVoteOptions } from '#shared/variables/voteOptions';
import { v7 as uuidv7 } from 'uuid';

export async function createVote(data: VoteCreationRequest, userId: string) {
  const voteId = await enterVoteCreationData(data, userId);
  if (data.candidates.length) {
    await enterPersonVoteCandidates(voteId, data.candidates);
  }

  return voteId;
}

async function enterVoteCreationData(data: VoteCreationRequest, userId: string) {
  const vote: typeof voteData.$inferInsert = {
    title: data.title,
    description: data.description,
    board: data.board,
    isPersonVote: data.isPersonVote,
    isSecret: data.isSecret,
    createdBy: userId,
  };

  const queryResponse = await db.insert(voteData).values(vote).returning({ voteId: voteData.id });
  return queryResponse.at(0)?.voteId ?? 0;
}

async function enterPersonVoteCandidates(voteId: number, candidates: string[]) {
  const uniqueCandidatesSet = new Set(candidates);
  const uniqueCandidates = [...uniqueCandidatesSet];
  const enteredEntries = uniqueCandidates.map((candidate) => {
    const entry = {
      voteId,
      candidate,
    };
    return db.insert(voteCandidates).values(entry);
  });
  await Promise.all(enteredEntries);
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
    vote0: data.votes.at(0),
    vote1: data.votes.at(1),
    vote2: data.votes.at(2),
  };

  await db.insert(personVotes).values(vote);
}

// store user name and unique hash
export async function storeUser(userName: string, emailHash: string) {
  const userObj = {
    id: uuidv7(),
    emailHash,
    userName,
  };
  await db.insert(users).values(userObj).onConflictDoNothing();
}

// when user enters vote lobby
export async function connectUser(voteId: number, userId: string) {
  const user: typeof userVotes.$inferInsert = {
    userId,
    voteId,
  };

  await db.insert(userVotes).values(user).onConflictDoNothing();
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

export async function ignoreVote(userId: string, voteId: number) {
  await db.insert(ignoredVotes).values({ userId, voteId }).onConflictDoNothing();
}
