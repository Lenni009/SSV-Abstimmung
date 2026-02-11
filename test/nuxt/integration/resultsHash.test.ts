import type { NormalVoteSubmission, VoteCreationRequest } from '#shared/types/vote';
import {
  addNormalBallot,
  changeUserName,
  closeVote,
  connectUser,
  createVote,
  getNormalVoteResults,
  publishVote,
  setEntitlementStatus,
  setUserVoteStatus,
  startVote,
  storeUser,
  toggleVoteJoin,
} from '#server/db/queries';
import { assert, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanVoteResults, cleanVoteResultsResponse } from '#shared/utils/result';
import { generateVoteResult, queryResultData } from '#server/utils/result';
import { hashStringToBase64, hashStringToHex } from '#shared/utils/hash';
import { convertToPersonVoteStructure } from '#server/utils/dataTransform';
import { db } from '#server/db/db';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { voteOptions } from '#shared/variables/voteOptions';

vi.mock(import('uuid'), () => ({
  v7: () => '0196860e-ff7b-7000-91b5-bbb2e8ed8206',
}));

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

  it.for([{ changeName: false }, { changeName: true }])(
    'should have a consistent results hash for public normal votes',
    async ({ changeName }) => {
      const nameToEnter = changeName ? 'newName' : null;
      await changeUserName(nameToEnter, userId);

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

      await toggleVoteJoin(voteId, false);
      await closeVote(voteId);
      await publishVote(voteId);

      // get results
      const { voteMeta, autoAbstainVoters, presentPeople } = await queryResultData(voteId, userId);
      assert.isDefined(voteMeta);

      voteMeta.id = 39;
      voteMeta.createdAt = 1_768_143_508;

      const result = await getNormalVoteResults(voteId);

      const transformedNormalVoteResults = result.map(convertToPersonVoteStructure);
      const voteResultData = generateVoteResult(
        transformedNormalVoteResults,
        Object.values(voteOptions),
        voteMeta.isSecret,
        autoAbstainVoters,
        presentPeople,
      );

      const voteResultsResponse = cleanVoteResultsResponse(voteResultData);
      assert.isDefined(voteResultsResponse);

      const voteResultObj = { ...voteMeta, ...voteResultsResponse };
      const cleanResult = cleanVoteResults(voteResultObj);

      const resultsJson = JSON.stringify(cleanResult);
      const hash = await hashStringToHex(resultsJson);

      // compare hashes
      // hash from commit 59eaf10bc28f00c33245a88ac413400e42b4b496 (2025-11-21, post-nuxt-migration / pre-publish/delete functions)
      const expectedHash = 'b7bfee35135119343c7f35e126c495fb3307e247b88ff1e3e6c4c1f0e75204fd';
      expect(hash).toBe(expectedHash);
    },
  );
});

it.todo('manual close with auto abstain');
it.todo('person vote');
it.todo('anonymous normal vote');
it.todo('anonymous person vote');
