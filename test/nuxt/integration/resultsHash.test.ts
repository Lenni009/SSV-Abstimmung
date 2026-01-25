import type { VoteCreationRequest, NormalVoteSubmission } from '#shared/types/vote';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from '@@/server/db/db';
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
} from '@@/server/db/queries';
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { hashStringToBase64, hashStringToHex } from '#shared/utils/hash';
import { voteOptions } from '#shared/variables/voteOptions';
import { generateVoteResult, queryResultData } from '~~/server/utils/result';
import { convertToPersonVoteStructure } from '@@/server/utils/dataTransform';
import { cleanVoteMeta, cleanVoteResults } from '#shared/utils/result';
import { VoteResults } from '~/types/voteMeta';

vi.mock('uuid', () => ({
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
      const { voteMeta: voteMetaData, autoAbstainVoters, presentPeople } = await queryResultData(voteId, userId);
      if (!voteMetaData) throw new Error('undefined vote meta');

      voteMetaData.id = 39;
      voteMetaData.createdAt = 1768143508;
      const voteMeta = cleanVoteMeta(voteMetaData);

      const result = await getNormalVoteResults(voteId);

      const transformedNormalVoteResults = result.map(convertToPersonVoteStructure);
      const voteResultData = generateVoteResult(
        transformedNormalVoteResults,
        Object.values(voteOptions),
        voteMeta.isSecret,
        autoAbstainVoters,
        presentPeople,
      );

      const cleanVoteResult = cleanVoteResults(voteResultData);

      const voteResultObj = { ...voteMeta, ...cleanVoteResult };
      const parsedResults = VoteResults.parse(voteResultObj);

      const resultsJson = JSON.stringify(parsedResults);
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
