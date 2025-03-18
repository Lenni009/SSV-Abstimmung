/**
 * returns random number with min and max included
 */
export const getRndIntInclusive = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * returns random number with min included and max excluded
 */
export const getRndIntExclusive = (min: number, max: number) => Math.floor(Math.random() * (max - min)) + min;
