const isLocalHost = window.location.hostname === 'localhost';
const protocol = isLocalHost ? 'ws' : 'ws'; // change second arg to wss
export const getWebSocketUrl = (voteId: string | number) =>
  `${protocol}://${window.location.host}/api/ws/${voteId}`;
