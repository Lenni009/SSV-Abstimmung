const isLocalHost = globalThis?.location?.hostname === 'localhost';
const protocol = isLocalHost ? 'ws' : 'wss';
export const getWebSocketUrl = (voteId: string | number) =>
  `${protocol}://${globalThis?.location?.host}/api/ws/${voteId}`;

export const buildSocketAuthMessage = (token: string) => `Bearer ${token}`;
