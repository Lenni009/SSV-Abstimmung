import { assert, describe, expect, it, vi } from 'vitest';
import { createVote, getCandidates, getVoteMeta } from '~/utils/api';
import type { VoteCreationRequest } from '#shared/types/vote';
// import { setup } from '@nuxt/test-utils/e2e';

const expectedUserUuid = '0196860e-ff7b-7000-91b5-bbb2e8ed8206';
vi.mock(import('uuid'), () => ({
  v7: () => expectedUserUuid,
}));

// this is really fucked up. We're blocked by the tooling here.
// there are errors with conflicting source maps
// bun import issues: https://github.com/nuxt/test-utils/issues/1490
// port timeouts: https://github.com/nuxt/nuxt/discussions/25204
// and generally a constant 404 even if everything should work fine
describe.todo.skip('vote creation', () => {
  // await setup({
  //   dev: true,
  // });

  it.todo('should create normal vote correctly');

  // this probably fails, it's WIP and blocked by other issues
  it('should create person vote correctly', async () => {
    const body: VoteCreationRequest = {
      board: 'StuRa',
      description: '',
      isPersonVote: true,
      isSecret: false,
      title: 'Public Person Test Vote',
      candidates: ['candidate1', 'candidate2'],
    };

    const voteId = await createVote(body);
    assert.isDefined(voteId);
    const { data: voteMeta } = await getVoteMeta(voteId.id);
    assert.isDefined(voteMeta.value);

    voteMeta.value.createdAt = 1_768_143_508;

    const expectedResult = {
      id: 1,
      title: 'Public Person Test Vote',
      description: '',
      board: 'StuRa',
      isPersonVote: true,
      isSecret: false,
      isJoinEnabled: true,
      hasStarted: false,
      isClosed: false,
      isPublished: false,
      isDeleted: false,
      createdBy: { userPublicId: expectedUserUuid },
      createdAt: 1_768_143_508,
    };

    const { data: candidates } = await getCandidates(voteId.id);
    const expectedCandidates = [
      { id: 1, name: 'candidate1' },
      { id: 2, name: 'candidate2' },
    ];

    expect(voteMeta).toStrictEqual(expectedResult);
    expect(candidates).toStrictEqual(expectedCandidates);
  });
});
