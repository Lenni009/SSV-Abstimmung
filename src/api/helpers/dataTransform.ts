import type { NormalVoteWithIndex, PersonVoteWithIndex } from '@/shared/types/vote';
import type { VoteResultDetails } from '@/shared/types/results';
import { voteOptions } from '@/shared/variables/voteOptions';

// gives the amount of occurrences of each option
export function generateNumberResults(votes: PersonVoteWithIndex[]): Record<string, number> {
  const results = new Map<string, number>();

  for (const vote of votes) {
    const voteValues = [vote.vote0, vote.vote1, vote.vote2];
    for (const option of voteValues) {
      if (option) {
        const storedNumber = results.get(option) ?? 0;
        results.set(option, storedNumber + 1);
      }
    }
  }

  const resultObj = Object.fromEntries(results);

  return resultObj;
}

// converts a normal vote to a person vote object for better internal data handling. Only the first item is filled, the other two items are null
export function convertToPersonVoteStructure(vote: NormalVoteWithIndex): PersonVoteWithIndex {
  let voteOption: string | null = null;

  if (vote.agree) {
    voteOption = voteOptions.agree;
  } else if (vote.disagree) {
    voteOption = voteOptions.disagree;
  } else if (vote.abstain) {
    voteOption = voteOptions.abstain;
  }

  return {
    userId: vote.userId,
    userName: vote.userName,
    userPublicId: vote.userPublicId,
    vote0: voteOption,
    vote1: null,
    vote2: null,
  };
}

// gives the vote detail item for a specific user containing data about one specific vote
// this is only used for public votes. Secret votes will not call this function, but we need to guard for them regardless
export function generateDetailItem(vote: PersonVoteWithIndex, autoAbstainVoters: string[]): VoteResultDetails {
  if (!vote.userId || !vote.userName || !vote.userPublicId) throw new Error('userId is null on a public vote');
  const resultVoteObj: VoteResultDetails = {
    userPublicId: vote.userPublicId,
    userName: vote.userName,
    hasVoted: !autoAbstainVoters.includes(vote.userId),
    vote: [vote.vote0, vote.vote1, vote.vote2],
  };
  return resultVoteObj;
}
