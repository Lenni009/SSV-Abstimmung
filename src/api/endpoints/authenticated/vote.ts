import { VoteDataResponse, VoteSubmission } from '@/shared/types/vote';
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
} from '@/api/db';
import { TypeBox } from '@sinclair/typemap';
import { Id } from '@/shared/types/id';
import { amountOfValidVotes } from '@/shared/variables/vote';
import { voteOptions } from '@/shared/variables/voteOptions';
import { bearerToUserId } from '@/api/helpers/userId';
import { bearer } from '@elysiajs/bearer';
import { validateBearer } from '@/api/helpers/keycloak';

export const voteEndpoints = new Elysia({ name: 'vote' })
  .use(bearer())
  // get vote data for voting
  .get(
    '/vote/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const { isValid } = await validateBearer(bearer);
      if (!isValid) return error('Unauthorized');

      const [voteMeta, candidates] = await Promise.all([getVoteMeta(voteId), getCandidates(voteId)]);
      if (!voteMeta) return error('Not Found');

      const data = VoteDataResponse.parse({ ...voteMeta, candidates });

      return data;
    },
    {
      params: TypeBox(Id),
    }
  )
  .post(
    '/vote/:id',
    async ({ body: voteData, params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      const [voteMeta, isAllowedToVote, hasVoted] = await Promise.all([
        getVoteMeta(voteId),
        getUserVoteEntitlementStatus(voteId, userId),
        getUserVoteStatus(voteId, userId),
      ]);

      if (hasVoted) return error('Conflict');

      if (!voteMeta || !userId) return error('Not Found');
      const { isSecret, hasStarted, isClosed, isPersonVote } = voteMeta;

      const isOpen = hasStarted && !isClosed;
      if (!isOpen || !isAllowedToVote) return error('Forbidden');

      if ((isPersonVote && voteData.voteType !== 'person') || (!isPersonVote && voteData.voteType !== 'normal'))
        return error('Bad Request');

      const userIdToEnterInDB = isSecret ? null : userId;
      if (voteData.voteType === 'normal' && Object.values(voteOptions).includes(voteData.vote)) {
        await addNormalBallot(voteId, userIdToEnterInDB, voteData);
      } else if (voteData.voteType === 'person') {
        voteData.votes = voteData.votes.slice(0, amountOfValidVotes).filter(Boolean);
        await addPersonBallot(voteId, userIdToEnterInDB, voteData);
      } else {
        return error('Bad Request');
      }
      await setUserVoteStatus(voteId, userId);
      return error('OK');
    },
    {
      body: TypeBox(VoteSubmission),
      params: TypeBox(Id),
    }
  )
  // whether user x has voted yet and whether user x has created the vote
  .get(
    '/uservote/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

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
