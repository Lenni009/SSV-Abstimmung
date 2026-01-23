import type { VoteCreationRequest, NormalVoteSubmission } from '#shared/types/vote';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from '@@/server/db/db';
import {
  addNormalBallot,
  closeVote,
  connectUser,
  createVote,
  getNormalVoteResults,
  getVoteMeta,
  publishVote,
  setEntitlementStatus,
  setUserVoteStatus,
  startVote,
  storeUser,
} from '@@/server/db/queries';
import { describe, it, expect, beforeAll } from 'vitest';
import { hashStringToBase64, hashStringToHex } from '#shared/utils/hash';

describe('resultsHash', () => {
  let userId: string;

  beforeAll(async () => {
    // create DB
    await migrate(db, { migrationsFolder: process.env.DB_MIGRATIONS_FOLDER ?? '' });

    // create user
    const userName = 'example';
    const userEmail = 'example@htwk-leipzig.de';
    userId = await hashStringToBase64(userEmail);
    await storeUser(userName, userId);
  });

  it('should have a consistent results hash for public normal votes', async () => {
    // create voting data
    const body: VoteCreationRequest = {
      board: 'StuRa',
      description: '',
      isPersonVote: false,
      isSecret: false,
      title: 'Public Normal Test Vote',
      candidates: [],
    };

    const voteId = await createVote(body, userId);

    // check in
    await connectUser(voteId, userId);
    await setEntitlementStatus(voteId, userId, true);

    await startVote(voteId);

    // vote
    const voteData: NormalVoteSubmission = {
      vote: 'Ja',
      voteType: 'normal',
    };

    await addNormalBallot(voteId, userId, voteData);
    await setUserVoteStatus(voteId, userId);

    await closeVote(voteId);
    await publishVote(voteId);

    // get results
    const voteMetaData = await getVoteMeta(voteId);
    if (!voteMetaData) throw new Error('undefined vote meta');
    const { isDeleted: _isDeleted, isPublished: _isPublished, ...voteMeta } = voteMetaData;

    const result = await getNormalVoteResults(voteId);

    const voteResultObj = { ...voteMeta, ...result };

    const resultsJson = JSON.stringify(voteResultObj);
    console.log(voteResultObj)
    const hash = await hashStringToHex(resultsJson);

    // compare hashes
    const expectedHash = '6f93cc6a2de2afe69115b97a5a0978691e22dc3af63bd425a74698ea8b69f6c3';
    expect(hash).toBe(expectedHash);
  });
});

// should not be impacted by changed name
// manual close with auto abstain
