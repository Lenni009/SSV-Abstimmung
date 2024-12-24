export const getWebSocketUrl = (voteId: string | number) => `${import.meta.env.VITE_API_WS_URL}/ws/${voteId}`;
