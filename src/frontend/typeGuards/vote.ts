import type { VoteDataResponse, VoteObject } from '@/shared/types/contracts';
import { isObject } from './isObject';

export function isVoteObject(obj: unknown): obj is VoteObject {
  const objIsObject = isObject(obj);
  const objHasId = objIsObject && 'id' in obj && typeof obj.id === 'number';
  const objHasTitle = objIsObject && 'title' in obj && typeof obj.title === 'string';
  const objHasBoard = objIsObject && 'board' in obj && typeof obj.board === 'string';
  const objHasTimestamp = objIsObject && 'timestamp' in obj && typeof obj.timestamp === 'number';
  return objHasId && objHasTitle && objHasBoard && objHasTimestamp;
}

export function isVoteDataResponse(obj: unknown): obj is VoteDataResponse {
  const objIsObject = isObject(obj);
  const objHasTitle = objIsObject && 'title' in obj && typeof obj.title === 'string';
  const objHasPersonVoteStatus = objIsObject && 'isPersonVote' in obj && typeof obj.isPersonVote === 'boolean';
  const objHasStartedStatus = objIsObject && 'hasStarted' in obj && typeof obj.hasStarted === 'boolean';
  const objHasClosedStatus = objIsObject && 'isClosed' in obj && typeof obj.isClosed === 'boolean';
  const objHasCandidates =
    objIsObject &&
    'candidates' in obj &&
    Array.isArray(obj.candidates) &&
    obj.candidates.every((item) => typeof item === 'string');
  return objHasTitle && objHasPersonVoteStatus && objHasStartedStatus && objHasClosedStatus && objHasCandidates;
}
