import { webSocketMessages } from '#shared/variables/websocket';
import { getUserExistsForVote, disconnectUser, getVoteMeta } from '@@/server/db/queries';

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

    // pooling these two requests to hopefully speed up the vote joining process a little
    const [voteMeta, { user }] = await Promise.all([getVoteMeta(voteId), requireUserSession(peer)]);
    if (!voteMeta || voteMeta.hasStarted || voteMeta.isDeleted || !user) return;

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
    const { id: voteId } = Id.parse(peer.context);
    const socketId = peer.id;

    // we're always executing the below code, even if the vote has started, to make sure that there are no dead entries in the connections map
    const userId = findUserIdFromConnection(socketId, connections);
    if (userId) {
      const userConnections = connections.get(userId);
      userConnections?.delete(socketId);

      if (!userConnections?.size) {
        // delete whole object to save memory
        connections.delete(userId);

        // if it was the last connection for that user, also set them to disconnected in the DB
        const [userExistsForVote, voteMeta] = await Promise.all([
          getUserExistsForVote(voteId, userId),
          getVoteMeta(voteId),
        ]);
        // don't bother if the vote has already started
        if (userExistsForVote && !voteMeta?.hasStarted) {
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
