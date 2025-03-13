import { webSocketMessages } from '@/shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser, getUserVoteCreatorStatus } from '../../db';
import { Id } from '@/shared/types/id';
import bearer from '@elysiajs/bearer';
import { validateBearer } from '@/api/helpers/keycloak';
import { getUserIdFromToken } from '@/api/helpers/userId';

export const socketEndpoints = new Elysia({ name: 'socket' }).use(bearer()).ws('/ws/:id', {
  body: t.String(),
  params: TypeBox(Id),
  response: t.String(),
  open(ws) {
    ws.subscribe(ws.data.params.id.toString());
  },
  async message(ws, message) {
    if (message === webSocketMessages.heartBeatMessage) {
      ws.send(webSocketMessages.heartBeatResponse);
    } else {
      // only the vote creator can announce start and end
      if (message === webSocketMessages.start || message === webSocketMessages.end) {
        const voteId = ws.data.params.id;
        const bearer = ws.data.bearer;
        const { payload } = await validateBearer(bearer);
        const userId = getUserIdFromToken(payload);
        if (!userId || voteId <= 0) return;
        const isVoteCreator = await getUserVoteCreatorStatus(voteId, userId);
        if (!isVoteCreator) return;
      }
      ws.publish(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const bearer = ws.data.bearer;
    const { payload } = await validateBearer(bearer);
    const userId = getUserIdFromToken(payload);
    if (userId && voteId > 0) {
      await disconnectUser(voteId, userId);
      ws.publish(ws.data.params.id.toString(), webSocketMessages.user);
    }
    ws.unsubscribe(ws.data.params.id.toString());
  },
});
