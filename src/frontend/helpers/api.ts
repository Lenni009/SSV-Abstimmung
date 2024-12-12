import type { VoteCreationRequest } from '@/shared/types/contracts';

export async function createVote(voteData: VoteCreationRequest): Promise<number> {
  console.log(import.meta.env.VITE_API_HTTP_URL);
  const voteRequest = await fetch(`${import.meta.env.VITE_API_HTTP_URL}/create`, {
    method: 'POST',
    body: JSON.stringify(voteData),
  });

  const { voteId } = await voteRequest.json();
  return voteId;
}

export function establishWebSocket() {
  const ws = new WebSocket(`${import.meta.env.VITE_API_WS_URL}/ws`);
  return ws;
}
