import { webSocketMessages } from '#shared/variables/websocket';
import { TypeBox } from '@sinclair/typemap';
import { Elysia, t } from 'elysia';
import { disconnectUser, getUserExistsForVote } from '@@/server/db';
import { Id } from '#shared/types/id';
import { bearerToUserId, findUserIdFromConnection } from '@@/server/utils/userId';

const authPromises = new Map<string, Promise<void>>();
const connections = new Map<string, Set<string>>();
export type Connections = typeof connections;

export const socketEndpoints = new Elysia({ name: 'socket' }).ws('/ws/:id', {
  body: t.String(),
  params: TypeBox(Id),
  response: t.String(),
  open(ws) {
    ws.subscribe(ws.data.params.id.toString());
  },
  message: async (ws, message) => {
    if (message === webSocketMessages.heartBeatMessage) {
      ws.sendText(webSocketMessages.heartBeatResponse);
    } else if (message.startsWith('Bearer')) {
      const socketId = ws.id;
      const authPromise = authSequence(socketId, message);
      authPromises.set(socketId, authPromise);
      await authPromise;
      authPromises.delete(socketId);
    } else {
      ws.publishText(ws.data.params.id.toString(), message);
    }
  },
  close: async (ws) => {
    const voteId = ws.data.params.id;
    const socketId = ws.id;

    const authPromise = authPromises.get(socketId);
    if (authPromise) {
      await authPromise;
    }

    const userId = findUserIdFromConnection(socketId, connections);
    if (userId) {
      connections.get(userId)?.delete(socketId);
      if (!connections.get(userId)?.size) {
        // delete whole object to save memory
        connections.delete(userId);

        // if it was the last connection for that user, also set them to disconnected in the DB
        const userExistsForVote = await getUserExistsForVote(voteId, userId);
        if (userExistsForVote && voteId > 0) {
          await disconnectUser(voteId, userId);
          ws.publishText(voteId.toString(), webSocketMessages.user);
        }
      }
    }
    ws.unsubscribe(voteId.toString());
  },
});

async function authSequence(socketId: string, message: string) {
  // auth
  const token = message.split(' ').at(1);
  const userId = await bearerToUserId(token);
  if (!userId) return;
  const connnectionSet = connections.get(userId) ?? new Set<string>();
  connnectionSet.add(socketId);
  connections.set(userId, connnectionSet);
}
