import { VoteDataResponse, VoteSubmission } from '@/shared/types/vote';
import { Elysia } from 'elysia';
import {
  addNormalBallot,
  addPersonBallot,
  getCandidates,
  getUserIdFromToken,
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

export const voteEndpoints = new Elysia({ name: 'vote' })
  // get vote data for voting
  .get(
    '/vote/:id',
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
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
    async ({ body: voteData, params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');

      const [voteMeta, isAllowedToVote, userId, hasVoted] = await Promise.all([
        getVoteMeta(voteId),
        getUserVoteEntitlementStatus(voteId, token.value),
        getUserIdFromToken(token.value),
        getUserVoteStatus(voteId, token.value),
      ]);

      if (hasVoted) return error('Conflict');

      if (!voteMeta || !userId) return error('Not Found');
      const { isSecret, hasStarted, isClosed, isPersonVote } = voteMeta;

      const isOpen = hasStarted && !isClosed;
      if (!isOpen || !isAllowedToVote) return error('Forbidden');

      if ((isPersonVote && voteData.voteType !== 'person') || (!isPersonVote && voteData.voteType !== 'normal'))
        return error('Bad Request');

      const userIdToEnterInDB = isSecret ? null : userId;
      if (voteData.voteType === 'normal') {
        if (!Object.values(voteOptions).includes(voteData.vote)) return error('Bad Request');
        await addNormalBallot(voteId, userIdToEnterInDB, voteData);
      } else {
        voteData.votes = voteData.votes.slice(0, amountOfValidVotes).filter(Boolean);
        await addPersonBallot(voteId, userIdToEnterInDB, voteData);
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
    async ({ params: { id: voteId }, cookie: { token }, error }) => {
      if (!token.value) return error('Unauthorized');
      const [hasVoted, isCreator] = await Promise.all([
        getUserVoteStatus(voteId, token.value),
        getUserVoteCreatorStatus(voteId, token.value),
      ]);
      return { hasVoted, isCreator };
    },
    {
      params: TypeBox(Id),
    }
  );
