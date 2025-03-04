const isLocalHost = window.location.hostname === 'localhost';
const protocol = isLocalHost ? 'ws' : 'wss';
export const getWebSocketUrl = (voteId: string | number) =>
  `${protocol}://${import.meta.env.VITE_API_URL}/api/ws/${voteId}`;
