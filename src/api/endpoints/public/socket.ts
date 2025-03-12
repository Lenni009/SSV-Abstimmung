import { webSocketMessages } from '@/shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser, getUserVoteCreatorStatus } from '../../db';
import { Id } from '@/shared/types/id';

export const socketEndpoints = new Elysia({ name: 'socket' }).ws('/ws/:id', {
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
        const token = ws.data.cookie.token.value;
        if (!token || voteId <= 0) return;
        const isVoteCreator = await getUserVoteCreatorStatus(voteId, token);
        if (!isVoteCreator) return;
      }
      ws.publish(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const token = ws.data.cookie.token.value;
    if (token && voteId > 0) {
      await disconnectUser(voteId, token);
      ws.publish(ws.data.params.id.toString(), webSocketMessages.user);
    }
    ws.unsubscribe(ws.data.params.id.toString());
  },
});
