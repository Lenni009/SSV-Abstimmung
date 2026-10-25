// oxlint-disable typescript/no-unnecessary-condition -- globalthis.location is undefined during SSR
const isLocalHost = globalThis?.location?.hostname === 'localhost';
const protocol = isLocalHost ? 'ws' : 'wss';
export const getWebSocketUrl = (voteId: string | number) =>
  `${protocol}://${globalThis?.location?.host}/api/public/ws/${voteId}`;
