import type { VoteCreationRequest } from '@/shared/types/contracts';

export const buildApiPath = (path: string) => `${import.meta.env.VITE_API_HTTP_URL}${path}`;

// TODO: This returns `any`, we're just telling the compiler it is a number. There should be actual error handling here.
export async function createVote(voteData: VoteCreationRequest): Promise<number> {
  const voteRequest = await fetch(buildApiPath('/create'), {
    method: 'POST',
    body: JSON.stringify(voteData),
    credentials: 'include', // TODO: review whether this is necessary after proper auth has been implemented
  });

  const { voteId } = await voteRequest.json();
  return voteId;
}
