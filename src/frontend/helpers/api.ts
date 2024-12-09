import type { VoteCreationRequest } from '@/shared/types/contracts';

export async function createVote(voteData: VoteCreationRequest) {
  console.log('Hi');
  const voteRequest = await fetch('http://localhost:8000/wss');
  // const voteRequest = await fetch('http://localhost:8000/create', {
  //   method: 'POST',
  //   body: JSON.stringify(voteData),
  // });

  // const { voteId } = await voteRequest.json();
  // console.log(voteId);
  return Math.random();
}
