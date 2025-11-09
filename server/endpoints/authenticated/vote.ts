import { VoteDataResponse, VoteSubmission } from '#shared/types/vote';
import { Elysia } from 'elysia';
import {
  addNormalBallot,
  addPersonBallot,
  getCandidates,
  getUserVoteCreatorStatus,
  getUserVoteEntitlementStatus,
  getUserVoteStatus,
  getVoteMeta,
  setUserVoteStatus,
} from '@@/server/db';
import { TypeBox } from '@sinclair/typemap';
import { Id } from '#shared/types/id';
import { amountOfValidVotes } from '#shared/variables/vote';
import { voteOptions } from '#shared/variables/voteOptions';
import { bearerToUserId } from '@@/server/utils/userId';
import { bearer } from '@elysiajs/bearer';

export const voteEndpoints = new Elysia({ name: 'vote' })
  .use(bearer())
  // get vote data for voting
  .get(
    '/vote/:id',
    async ({ params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      const [isEntitled, voteMeta, candidates] = await Promise.all([
        getUserVoteEntitlementStatus(voteId, userId),
        getVoteMeta(voteId),
        getCandidates(voteId),
      ]);
      if (!voteMeta) return status('Not Found');
      if (voteMeta.hasStarted && !isEntitled) return status('Forbidden');

      const data = VoteDataResponse.parse({ ...voteMeta, candidates });

      return data;
    },
    {
      params: TypeBox(Id),
    }
  )
  .post(
    '/vote/:id',
    async ({ body: voteData, params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      const [voteMeta, isAllowedToVote, hasVoted] = await Promise.all([
        getVoteMeta(voteId),
        getUserVoteEntitlementStatus(voteId, userId),
        getUserVoteStatus(voteId, userId),
      ]);

      if (!voteMeta) return status('Not Found');
      const { isSecret, hasStarted, isClosed, isPersonVote } = voteMeta;

      const isOpen = hasStarted && !isClosed;
      if (!isOpen || !isAllowedToVote || hasVoted) return status('Forbidden');

      if ((isPersonVote && voteData.voteType !== 'person') || (!isPersonVote && voteData.voteType !== 'normal'))
        return status('Bad Request');

      const userIdToEnterInDB = isSecret ? null : userId;
      if (voteData.voteType === 'normal') {
        if (!Object.values(voteOptions).includes(voteData.vote)) return status('Bad Request');
        await addNormalBallot(voteId, userIdToEnterInDB, voteData);
      } else {
        voteData.votes = voteData.votes.slice(0, amountOfValidVotes).filter(Boolean);
        await addPersonBallot(voteId, userIdToEnterInDB, voteData);
      }
      await setUserVoteStatus(voteId, userId);
      return status('OK');
    },
    {
      body: TypeBox(VoteSubmission),
      params: TypeBox(Id),
    }
  )
  // whether user x has voted yet and whether user x has created the vote
  .get(
    '/uservote/:id',
    async ({ params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      const [hasVoted, isCreator] = await Promise.all([
        getUserVoteStatus(voteId, userId),
        getUserVoteCreatorStatus(voteId, userId),
      ]);
      return { hasVoted, isCreator };
    },
    {
      params: TypeBox(Id),
    }
  );
