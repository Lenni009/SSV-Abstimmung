import { webSocketMessages } from '@/shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser } from '../../db';
import { Id } from '@/shared/types/id';
import { bearer } from '@elysiajs/bearer';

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
      ws.publish(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const userId = 'test'; //FIXME: make this work
    if (userId && voteId > 0) {
      await disconnectUser(voteId, userId);
      ws.publish(ws.data.params.id.toString(), webSocketMessages.user);
    }
    ws.unsubscribe(ws.data.params.id.toString());
  },
});
