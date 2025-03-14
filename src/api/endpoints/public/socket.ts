import { webSocketMessages } from '@/shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser, getUserExistsForVote } from '../../db';
import { Id } from '@/shared/types/id';
import { bearerToUserId } from '@/api/helpers/userId';

export const socketEndpoints = new Elysia({ name: 'socket' }).ws('/ws/:id', {
  body: t.String(),
  params: TypeBox(Id),
  response: t.String(),
  query: t.Object({ token: t.Optional(t.String()) }),
  open(ws) {
    ws.subscribe(ws.data.params.id.toString());
  },
  message(ws, message) {
    if (message === webSocketMessages.heartBeatMessage) {
      ws.send(webSocketMessages.heartBeatResponse);
    } else {
      ws.publish(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const { token } = ws.data.query;
    const userId = await bearerToUserId(token);
    if (userId && voteId > 0) {
      const userExistsForVote = await getUserExistsForVote(voteId, userId);
      if (userExistsForVote) {
        await disconnectUser(voteId, userId);
        ws.publish(ws.data.params.id.toString(), webSocketMessages.user);
      }
    }
    ws.unsubscribe(ws.data.params.id.toString());
  },
});
