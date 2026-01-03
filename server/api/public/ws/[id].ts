import { webSocketMessages } from '#shared/variables/websocket';

export default defineWebSocketHandler({
  upgrade(request) {
    // the built in functions don't work with the request object, so we're using a custom one here.
    const url = URL.parse(request.url);

    const id = url?.pathname.split('/').at(-1) ?? '0';

    const { id: voteId } = Id.parse({ id });
    request.context.id = voteId;
  },

  open(peer) {
    const { id: voteId } = Id.parse(peer.context);

    peer.subscribe(voteId.toString());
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
  close(peer) {
    const { id: voteId } = Id.parse(peer.context);

    peer.unsubscribe(voteId.toString());
  },
});
