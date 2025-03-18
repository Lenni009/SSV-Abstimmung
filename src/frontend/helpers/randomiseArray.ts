import { getRndIntExclusive } from './randomNumber';

/**
 * Randomises the order of items in an array
 * @param arr The array to shuffle
 * @returns A new, deep cloned instance of the shuffled array
 */
export function randomiseArray<T>(arr: T[]): T[] {
  // cloning the array so we don't mutate the original array
  const orgArray = structuredClone(arr);
  const newArray: T[] = [];
  while (orgArray.length) {
    const randomIndex = getRndIntExclusive(0, orgArray.length);
    const randomElement = orgArray.splice(randomIndex, 1);
    newArray.push(...randomElement);
  }

  return newArray;
}
