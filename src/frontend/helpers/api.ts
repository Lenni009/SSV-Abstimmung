import type { VoteCreationRequest } from '@/shared/types/contracts';

// TODO: This returns `any`, we're just telling the compiler it is a number. There should be actual error handling here.
export async function createVote(voteData: VoteCreationRequest): Promise<number> {
  const voteRequest = await fetch(`${import.meta.env.VITE_API_HTTP_URL}/create`, {
    method: 'POST',
    body: JSON.stringify(voteData),
  });

  const { voteId } = await voteRequest.json();
  return voteId;
}
