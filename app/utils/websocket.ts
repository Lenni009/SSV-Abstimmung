const isLocalHost = window.location.hostname === 'localhost';
const protocol = isLocalHost ? 'ws' : 'wss';
export const getWebSocketUrl = (voteId: string | number) => `${protocol}://${window.location.host}/api/ws/${voteId}`;

export const buildSocketAuthMessage = (token: string) => `Bearer ${token}`;
