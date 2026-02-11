/**
 * @param min minimum number (included)
 * @param max maximum number (excluded)
 * @returns random number with min included and max excluded
 */
export const getRndIntExclusive = (min: number, max: number) => Math.floor(Math.random() * (max - min)) + min;
