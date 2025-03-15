import { webSocketMessages } from '@/shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser, getUserExistsForVote } from '../../db';
import { Id } from '@/shared/types/id';
import { bearerToUserId, findUserIdFromConnection } from '@/api/helpers/userId';
import type { Connections } from '@/api/types/socket';

const connections: Connections = {};

export const socketEndpoints = new Elysia({ name: 'socket' }).ws('/ws/:id', {
  body: t.String(),
  params: TypeBox(Id),
  response: t.String(),
  query: t.Object({ token: t.Optional(t.String()) }),
  open(ws) {
    ws.subscribe(ws.data.params.id.toString());
  },
  message: async (ws, message) => {
    if (message === webSocketMessages.heartBeatMessage) {
      ws.sendText(webSocketMessages.heartBeatResponse);
    } else if (message.startsWith('Bearer')) {
      // auth
      const token = message.split(' ').at(1);
      const userId = await bearerToUserId(token);
      if (!userId) return;
      connections[userId] ??= new Set();
      connections[userId].add(ws.id);
    } else {
      ws.publishText(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const socketId = ws.id;
    const userId = findUserIdFromConnection(socketId, connections);
    if (userId) {
      if (connections[userId].size === 1) {
        // delete whole object to save memory
        delete connections[userId];

        // if it was the last connection for that user, also set them to disconnected in the DB
        const userExistsForVote = await getUserExistsForVote(voteId, userId);
        if (userExistsForVote && voteId > 0) {
          await disconnectUser(voteId, userId);
          ws.publishText(ws.data.params.id.toString(), webSocketMessages.user);
        }
      } else {
        connections[userId].delete(socketId);
      }
    }
    ws.unsubscribe(ws.data.params.id.toString());
  },
});
