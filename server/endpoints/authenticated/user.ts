import {
  connectUser,
  getUserNameData,
  getUserExistsForVote,
  getVoteMeta,
  setBlockStatus,
  changeUserName,
} from '@@/server/db';
import { bearerToUserId } from '@@/server/utils/userId';
import { entitledPeoplePerBoard } from '@@/server/variables/entitledToVote';
import { nameOverrides } from '@@/server/variables/nameOverrides';
import { Id } from '#shared/types/id';
import { bearer } from '@elysiajs/bearer';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';

export const userEndpoints = new Elysia({ name: 'user' })
  .use(bearer())
  .post(
    '/checkin/:id',
    async ({ params: { id: voteId }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      const [userExistsInDb, voteMeta] = await Promise.all([getUserExistsForVote(voteId, userId), getVoteMeta(voteId)]);
      if (!voteMeta) return status('Not Found');
      const { board, hasStarted, isJoinEnabled } = voteMeta;

      if (hasStarted && !userExistsInDb) return status('Forbidden');

      try {
        await connectUser(voteId, userId);
      } catch {
        return status('Not Found');
      }

      // block user if (joining is disabled AND the vote hasn't started yet) OR (they just joined AND are not in the allow list AND allow list is not empty)
      if (
        (!isJoinEnabled && !hasStarted) ||
        (!userExistsInDb && entitledPeoplePerBoard[board]?.length && !entitledPeoplePerBoard[board]?.includes(userId))
      ) {
        await setBlockStatus(voteId, userId, true);
      }

      return status('OK');
    },
    {
      params: TypeBox(Id),
    }
  )
  .get('/username', async ({ bearer, status }) => {
    const userId = await bearerToUserId(bearer);
    if (!userId) return status('Unauthorized');

    const nameData = await getUserNameData(userId);
    if (!nameData) return status('Not Found');

    const { userName, customName, changedAt } = nameData;
    return {
      userName: customName ?? userName,
      isNameChanged: Boolean(customName) && (nameOverrides[userId] ?? 0) < changedAt,
    };
  })
  .patch(
    '/username',
    async ({ body: { newName }, bearer, status }) => {
      const userId = await bearerToUserId(bearer);
      if (!userId) return status('Unauthorized');

      const nameData = await getUserNameData(userId);
      if (!nameData) return status('Not Found');

      const newNameData = await changeUserName(nameData.userName === newName || !newName ? null : newName, userId);
      if (!newNameData) return status('Not Found');

      const { userName, customName } = newNameData;

      return { userName: customName ?? userName, isNameChanged: Boolean(customName) && userName !== customName };
    },
    {
      body: t.Object({ newName: t.String() }),
    }
  );
