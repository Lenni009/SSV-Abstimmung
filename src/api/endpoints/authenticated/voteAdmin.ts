import { Elysia, t } from 'elysia';
import {
  closeVote,
  createVote,
  enterNormalAutoAbstain,
  enterPersonAutoAbstain,
  getAutoAbstainVoters,
  getConnectedUsers,
  getUserVoteCreatorStatus,
  getVoteMeta,
  getVoteStartedStatus,
  setEntitlement,
  startVote,
  toggleVoteJoin,
} from '../../db';
import { TypeBox } from '@sinclair/typemap';
import { Id } from '@/shared/types/id';
import { VoteCreationRequest } from '@/shared/types/vote';
import { ConnectedUser, UserObj } from '@/shared/types/user';
import { bearerToUserId } from '@/api/helpers/userId';
import { bearer } from '@elysiajs/bearer';

export const voteAdminEndpoints = new Elysia({ name: 'voteAdmin' })
  .use(bearer())
  .post(
    '/create',
    async ({ body, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      if (body.isPersonVote && body.candidates.length < 1) return error('Unprocessable Content');

      const voteId = await createVote(body, userId);
      return { voteId };
    },
    {
      body: TypeBox(VoteCreationRequest),
    }
  )
  .patch(
    '/freeze/:id',
    async ({ params: { id: voteId }, body: { newJoinStatus }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');
      const [isVoteCreator, hasVoteStarted] = await Promise.all([
        getUserVoteCreatorStatus(voteId, userId),
        getVoteStartedStatus(voteId),
      ]);
      if (!isVoteCreator || hasVoteStarted) return error('Forbidden');

      const isJoinEnabled = await toggleVoteJoin(voteId, newJoinStatus);
      return { isJoinEnabled };
    },
    {
      params: TypeBox(Id),
      body: t.Object({ newJoinStatus: t.Boolean() }),
    }
  )
  .patch(
    '/start/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      const [isVoteCreator, connectedUsers] = await Promise.all([
        getUserVoteCreatorStatus(voteId, userId),
        getConnectedUsers(voteId),
      ]);
      if (!isVoteCreator) return error('Forbidden');

      const entitledPeople = ConnectedUser.array()
        .parse(connectedUsers)
        .filter(({ isBlocked }) => !isBlocked)
        .map(({ userId: entitledUserId }) => setEntitlement(voteId, entitledUserId));
      await Promise.all(entitledPeople);
      await startVote(voteId);
      return error('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
  // close vote
  .patch(
    '/close/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      const isVoteCreator = await getUserVoteCreatorStatus(voteId, userId);
      if (!isVoteCreator) return error('Forbidden');
      const [voteMeta, peopleNotVoted] = await Promise.all([getVoteMeta(voteId), getAutoAbstainVoters(voteId)]);
      if (!voteMeta) return error('Not Found');
      const { isPersonVote, isSecret } = voteMeta;
      const autoAbstainEntries = peopleNotVoted.map(({ userId }) => {
        const userIdToEnterInDB = isSecret ? null : userId;
        if (isPersonVote) {
          return enterPersonAutoAbstain(voteId, userIdToEnterInDB);
        } else {
          return enterNormalAutoAbstain(voteId, userIdToEnterInDB);
        }
      });
      await Promise.all(autoAbstainEntries);
      await closeVote(voteId);
      return error('OK'); // this is here so SonarQube doesn't complain
    },
    {
      params: TypeBox(Id),
    }
  )
  .get(
    '/users/:id',
    async ({ params: { id: voteId }, bearer, error }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return error('Unauthorized');

      const [connectedUsers, isVoteCreator] = await Promise.all([
        getConnectedUsers(voteId),
        getUserVoteCreatorStatus(voteId, userId),
      ]);
      if (!isVoteCreator) return error('Forbidden');

      const returnData = UserObj.array().parse(connectedUsers);
      return returnData;
    },
    {
      params: TypeBox(Id),
    }
  );
