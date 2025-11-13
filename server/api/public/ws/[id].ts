import { webSocketMessages } from '#shared/variables/websocket';
import { getUserExistsForVote, disconnectUser } from '~~/server/db';

const connections = new Map<string, Set<string>>();
type Connections = typeof connections;

export default defineWebSocketHandler({
  upgrade(request) {
    // the built in functions don't work with the request object, so we're a custom one here.
    const url = URL.parse(request.url);

    const id = url?.pathname.split('/').at(-1) ?? '0';

    const { id: voteId } = Id.parse({ id });
    request.context.id = voteId;
  },

  async open(peer) {
    const { id: voteId } = Id.parse(peer.context);

    peer.subscribe(voteId.toString());

    // if we're not connecting to the vote, we don't need to add the user to the connections object
    // doing this here instead of in upgrade() because I didn't want to do some weird type gymnastics again with zod and the context object
    const url = URL.parse(peer.request.url);
    const isVoteScreen = url?.searchParams.has('vote') ?? false;
    if (!isVoteScreen) return;

    const { user } = await getUserSession(peer);
    if (!user) return;

    const socketId = peer.id;
    const { userId } = user;
    const connnectionSet = connections.get(userId) ?? new Set<string>();
    connnectionSet.add(socketId);
    connections.set(userId, connnectionSet);
  },
  message(peer, message) {
    const messageContent = message.text();
    if (messageContent === webSocketMessages.heartBeatMessage) {
      peer.send(webSocketMessages.heartBeatResponse);
    } else {
      const { id: voteId } = Id.parse(peer.context);
      peer.publish(voteId.toString(), messageContent);
    }
  },
  async close(peer) {
    console.log('CLOSING!!!');
    const { id: voteId } = Id.parse(peer.context);

    const socketId = peer.id;

    const userId = findUserIdFromConnection(socketId, connections);
    if (userId) {
      console.log('userId found');
      connections.get(userId)?.delete(socketId);

      if (!connections.get(userId)?.size) {
        console.log('no connections left');
        // delete whole object to save memory
        connections.delete(userId);

        // if it was the last connection for that user, also set them to disconnected in the DB
        const userExistsForVote = await getUserExistsForVote(voteId, userId);
        if (userExistsForVote) {
          await disconnectUser(voteId, userId);
          peer.publish(voteId.toString(), webSocketMessages.user);
        }
      }
    }
    peer.unsubscribe(voteId.toString());
  },
});

function findUserIdFromConnection(socketId: string, connections: Connections) {
  const connectionItems = connections.entries();
  const userConnection = connectionItems.find((item) => item[1]?.has(socketId));
  return userConnection?.[0];
}
